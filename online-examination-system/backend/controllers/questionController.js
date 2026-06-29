const Question = require('../models/Question');
const Test = require('../models/Test');

exports.createQuestion = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.testId);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const questionCount = await Question.countDocuments({ test: req.params.testId });
    req.body.test = req.params.testId;
    req.body.questionNumber = questionCount + 1;

    const question = await Question.create(req.body);

    test.questionCount = questionCount + 1;
    test.totalMarks = await calculateTotalMarks(req.params.testId);
    await test.save();

    res.status(201).json({ success: true, data: question });
  } catch (error) {
    next(error);
  }
};

exports.getQuestions = async (req, res, next) => {
  try {
    const questions = await Question.find({ test: req.params.testId }).sort({ questionNumber: 1 });
    res.status(200).json({ success: true, data: questions });
  } catch (error) {
    next(error);
  }
};

exports.getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.status(200).json({ success: true, data: question });
  } catch (error) {
    next(error);
  }
};

exports.updateQuestion = async (req, res, next) => {
  try {
    let question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const test = await Test.findById(question.test);
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    question = await Question.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    test.totalMarks = await calculateTotalMarks(question.test);
    await test.save();

    res.status(200).json({ success: true, data: question });
  } catch (error) {
    next(error);
  }
};

exports.deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const test = await Test.findById(question.test);
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Question.findByIdAndDelete(req.params.id);

    const remaining = await Question.find({ test: question.test }).sort({ questionNumber: 1 });
    for (let i = 0; i < remaining.length; i++) {
      remaining[i].questionNumber = i + 1;
      await remaining[i].save();
    }

    test.questionCount = remaining.length;
    test.totalMarks = await calculateTotalMarks(question.test);
    await test.save();

    res.status(200).json({ success: true, message: 'Question deleted' });
  } catch (error) {
    next(error);
  }
};

exports.reorderQuestions = async (req, res, next) => {
  try {
    const { questionIds } = req.body;
    for (let i = 0; i < questionIds.length; i++) {
      await Question.findByIdAndUpdate(questionIds[i], { questionNumber: i + 1 });
    }
    res.status(200).json({ success: true, message: 'Questions reordered' });
  } catch (error) {
    next(error);
  }
};

exports.bulkImportQuestions = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.testId);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { questions } = req.body;
    const existingCount = await Question.countDocuments({ test: req.params.testId });
    const created = [];

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      q.test = req.params.testId;
      q.questionNumber = existingCount + i + 1;
      const question = await Question.create(q);
      created.push(question);
    }

    test.questionCount = existingCount + created.length;
    test.totalMarks = await calculateTotalMarks(req.params.testId);
    await test.save();

    res.status(201).json({ success: true, data: created, count: created.length });
  } catch (error) {
    next(error);
  }
};

async function calculateTotalMarks(testId) {
  const questions = await Question.find({ test: testId, isActive: true });
  return questions.reduce((sum, q) => sum + q.marks, 0);
}
