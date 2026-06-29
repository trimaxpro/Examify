const Submission = require('../models/Submission');
const Test = require('../models/Test');
const Question = require('../models/Question');
const StudentRegistration = require('../models/StudentRegistration');

exports.registerForTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.testId);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    if (test.status !== 'published') {
      return res.status(400).json({ success: false, message: 'Test is not available' });
    }

    const now = new Date();
    if ((test.startDate && now < test.startDate) || (test.endDate && now > test.endDate)) {
      return res.status(400).json({ success: false, message: 'Test is not currently active' });
    }

    if (test.password && req.body.testPassword !== test.password) {
      return res.status(400).json({ success: false, message: 'Invalid test password' });
    }

    const existingReg = await StudentRegistration.findOne({ test: req.params.testId, email: req.body.email });
    if (existingReg) {
      const existingSubmission = await Submission.findOne({ registration: existingReg._id, test: req.params.testId, status: 'in_progress' });
      if (existingSubmission) {
        return res.status(200).json({ success: true, message: 'Resuming existing session', data: { registration: existingReg, submission: existingSubmission } });
      }

      if (!test.settings.allowRetest) {
        const completedCount = await Submission.countDocuments({ registration: existingReg._id, test: req.params.testId, status: { $in: ['submitted', 'auto_submitted'] } });
        if (completedCount >= test.attemptLimit) {
          return res.status(400).json({ success: false, message: 'Maximum attempts reached' });
        }
      }

      existingReg.attemptNumber += 1;
      await existingReg.save();

      const registration = existingReg;
      const questions = await Question.find({ test: req.params.testId, isActive: true });
      const answers = questions.map(q => ({ question: q._id, visited: false, isMarkedForReview: false }));

      const submission = await Submission.create({
        test: req.params.testId,
        registration: registration._id,
        answers,
        startTime: new Date(),
        totalMarksPossible: questions.reduce((sum, q) => sum + q.marks, 0),
        totalTimeTaken: 0
      });

      registration.status = 'started';
      registration.startTime = new Date();
      await registration.save();

      return res.status(201).json({ success: true, data: { registration, submission } });
    }

    const registration = await StudentRegistration.create({
      test: req.params.testId,
      fullName: req.body.fullName,
      rollNumber: req.body.rollNumber,
      registrationNumber: req.body.registrationNumber || '',
      class: req.body.class,
      section: req.body.section || '',
      email: req.body.email,
      phone: req.body.phone || '',
      instituteName: req.body.instituteName || '',
      customFields: req.body.customFields || {},
      status: 'started',
      startTime: new Date(),
      ipAddress: req.ip,
      browserInfo: req.headers['user-agent']
    });

    const questions = await Question.find({ test: req.params.testId, isActive: true });
    const answers = questions.map(q => ({ question: q._id, visited: false, isMarkedForReview: false }));

    const submission = await Submission.create({
      test: req.params.testId,
      registration: registration._id,
      answers,
      startTime: new Date(),
      totalMarksPossible: questions.reduce((sum, q) => sum + q.marks, 0),
      totalTimeTaken: 0,
      ipAddress: req.ip,
      browserInfo: req.headers['user-agent']
    });

    test.registrationCount += 1;
    test.submissionCount += 1;
    await test.save();

    res.status(201).json({ success: true, data: { registration, submission } });
  } catch (error) {
    next(error);
  }
};

exports.getTestQuestions = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.submissionId);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    const test = await Test.findById(submission.test);
    let questions = await Question.find({ test: submission.test, isActive: true });

    if (test.settings.randomizeQuestions) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    if (test.settings.randomizeOptions) {
      questions = questions.map(q => {
        const qObj = q.toObject();
        qObj.options = qObj.options.sort(() => Math.random() - 0.5);
        return qObj;
      });
    }

    const safeQuestions = questions.map(q => ({
      _id: q._id,
      questionNumber: q.questionNumber,
      type: q.type,
      questionText: q.questionText,
      questionImage: q.questionImage,
      latex: q.latex,
      codeSnippet: q.codeSnippet,
      options: q.options.map(opt => ({ text: opt.text, image: opt.image })),
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      difficulty: q.difficulty
    }));

    res.status(200).json({
      success: true,
      data: {
        test: { title: test.title, duration: test.duration, totalMarks: test.totalMarks, instructions: test.instructions, settings: test.settings },
        questions: safeQuestions,
        submission: { ...submission.toObject(), startTime: submission.startTime }
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.saveAnswer = async (req, res, next) => {
  try {
    const { questionId, selectedOptions, textAnswer, isMarkedForReview, timeSpent } = req.body;
    const submission = await Submission.findById(req.params.submissionId);

    if (!submission || submission.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Invalid submission' });
    }

    const answerIndex = submission.answers.findIndex(a => a.question.toString() === questionId);
    if (answerIndex === -1) {
      return res.status(404).json({ success: false, message: 'Question not found in submission' });
    }

    if (selectedOptions !== undefined) submission.answers[answerIndex].selectedOptions = selectedOptions;
    if (textAnswer !== undefined) submission.answers[answerIndex].textAnswer = textAnswer;
    if (isMarkedForReview !== undefined) submission.answers[answerIndex].isMarkedForReview = isMarkedForReview;
    submission.answers[answerIndex].visited = true;
    if (timeSpent !== undefined) submission.answers[answerIndex].timeSpent = timeSpent;

    await submission.save();

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

exports.autoSave = async (req, res, next) => {
  try {
    const { answers } = req.body;
    const submission = await Submission.findById(req.params.submissionId);

    if (!submission || submission.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Invalid submission' });
    }

    for (const answerUpdate of answers) {
      const idx = submission.answers.findIndex(a => a.question.toString() === answerUpdate.questionId);
      if (idx !== -1) {
        if (answerUpdate.selectedOptions !== undefined) submission.answers[idx].selectedOptions = answerUpdate.selectedOptions;
        if (answerUpdate.textAnswer !== undefined) submission.answers[idx].textAnswer = answerUpdate.textAnswer;
        if (answerUpdate.isMarkedForReview !== undefined) submission.answers[idx].isMarkedForReview = answerUpdate.isMarkedForReview;
        submission.answers[idx].visited = true;
        if (answerUpdate.timeSpent !== undefined) submission.answers[idx].timeSpent = answerUpdate.timeSpent;
      }
    }

    await submission.save();
    res.status(200).json({ success: true, message: 'Auto-saved' });
  } catch (error) {
    next(error);
  }
};

exports.logAntiCheatEvent = async (req, res, next) => {
  try {
    const { registrationId, event, details } = req.body;
    const registration = await StudentRegistration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    registration.antiCheatFlags.push({ event, timestamp: new Date(), details });
    if (event === 'tab_switch') registration.tabSwitchCount += 1;
    if (event === 'fullscreen_exit') registration.fullscreenExitCount += 1;

    await registration.save();
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.submitExam = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.submissionId).populate('test');
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    if (submission.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Exam already submitted' });
    }

    const questions = await Question.find({ test: submission.test._id, isActive: true });
    const questionMap = {};
    questions.forEach(q => { questionMap[q._id.toString()] = q; });

    let totalObtained = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let objectiveMarks = 0;
    let subjectiveMarks = 0;

    for (const answer of submission.answers) {
      const question = questionMap[answer.question.toString()];
      if (!question) continue;

      const isObjective = ['mcq_single', 'mcq_multiple', 'true_false'].includes(question.type);

      if (isObjective) {
        let isCorrect = false;

        if (question.type === 'mcq_single' || question.type === 'true_false') {
          const correctOptions = question.options.filter(o => o.isCorrect).map(o => o.text);
          isCorrect = answer.selectedOptions.length === correctOptions.length &&
            answer.selectedOptions.every(opt => correctOptions.includes(opt));
        } else if (question.type === 'mcq_multiple') {
          const correctOptions = question.options.filter(o => o.isCorrect).map(o => o.text);
          isCorrect = answer.selectedOptions.length === correctOptions.length &&
            answer.selectedOptions.sort().join(',') === correctOptions.sort().join(',');
        }

        answer.isCorrect = isCorrect;

        if (answer.selectedOptions.length === 0 && !answer.textAnswer) {
          answer.marksObtained = 0;
          skippedCount++;
        } else if (isCorrect) {
          answer.marksObtained = question.marks;
          correctCount++;
          objectiveMarks += question.marks;
        } else {
          answer.marksObtained = -question.negativeMarks;
          wrongCount++;
          objectiveMarks -= question.negativeMarks;
        }
      } else {
        answer.isEvaluated = false;
        answer.marksObtained = 0;
        subjectiveMarks = 0;
      }

      totalObtained += answer.marksObtained;
    }

    const endTime = new Date();
    const totalTimeTaken = Math.floor((endTime - submission.startTime) / 1000);

    submission.answers = submission.answers;
    submission.totalMarksObtained = Math.max(0, totalObtained);
    submission.percentage = submission.totalMarksPossible > 0
      ? ((Math.max(0, totalObtained) / submission.totalMarksPossible) * 100).toFixed(2)
      : 0;
    submission.correctAnswers = correctCount;
    submission.wrongAnswers = wrongCount;
    submission.skippedQuestions = skippedCount;
    submission.accuracy = (correctCount + wrongCount) > 0
      ? ((correctCount / (correctCount + wrongCount)) * 100).toFixed(2)
      : 0;
    submission.objectiveMarks = objectiveMarks;
    submission.subjectiveMarks = subjectiveMarks;
    submission.isPassed = totalObtained >= submission.test.passingMarks;
    submission.status = req.body.autoSubmitted ? 'auto_submitted' : 'submitted';
    submission.endTime = endTime;
    submission.totalTimeTaken = totalTimeTaken;

    submission.grade = calculateGrade(submission.percentage);

    await submission.save();

    const registration = await StudentRegistration.findById(submission.registration);
    if (registration) {
      registration.status = 'completed';
      registration.endTime = endTime;
      registration.durationTaken = totalTimeTaken;
      await registration.save();
    }

    const allSubmissions = await Submission.find({ test: submission.test._id, status: { $in: ['submitted', 'auto_submitted', 'evaluated'] } })
      .sort({ totalMarksObtained: -1 });

    allSubmissions.forEach((sub, index) => {
      sub.rank = index + 1;
      sub.save();
    });

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

function calculateGrade(percentage) {
  const p = parseFloat(percentage);
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B+';
  if (p >= 60) return 'B';
  if (p >= 50) return 'C';
  if (p >= 40) return 'D';
  return 'F';
}

exports.getSubmissionsForTest = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = { test: req.params.testId };

    if (status) query.status = status;

    let submissions = await Submission.find(query)
      .populate('registration')
      .populate('test', 'title totalMarks passingMarks')
      .sort({ totalMarksObtained: -1 });

    if (search) {
      submissions = submissions.filter(s =>
        s.registration && (
          s.registration.fullName.toLowerCase().includes(search.toLowerCase()) ||
          s.registration.rollNumber.toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    const total = submissions.length;
    const paginatedSubmissions = submissions.slice((page - 1) * limit, page * limit);

    res.status(200).json({
      success: true,
      data: paginatedSubmissions,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit), limit: parseInt(limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getRegistrationsForTest = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { test: req.params.testId };

    let registrations = await StudentRegistration.find(query).sort({ createdAt: -1 });

    if (search) {
      registrations = registrations.filter(r =>
        r.fullName.toLowerCase().includes(search.toLowerCase()) ||
        r.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
        r.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = registrations.length;
    const paginated = registrations.slice((page - 1) * limit, page * limit);

    res.status(200).json({
      success: true,
      data: paginated,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit), limit: parseInt(limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.evaluateSubjective = async (req, res, next) => {
  try {
    const { submissionId, answers } = req.body;
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    let subjectiveMarks = 0;
    for (const ans of answers) {
      const idx = submission.answers.findIndex(a => a.question.toString() === ans.questionId);
      if (idx !== -1) {
        submission.answers[idx].marksObtained = ans.marks;
        submission.answers[idx].teacherComment = ans.comment || '';
        submission.answers[idx].isEvaluated = true;
        subjectiveMarks += ans.marks;
      }
    }

    submission.subjectiveMarks = subjectiveMarks;
    submission.totalMarksObtained = submission.objectiveMarks + subjectiveMarks;
    submission.percentage = submission.totalMarksPossible > 0
      ? ((submission.totalMarksObtained / submission.totalMarksPossible) * 100).toFixed(2) : 0;
    submission.grade = calculateGrade(submission.percentage);
    submission.isPassed = submission.totalMarksObtained >= (await Test.findById(submission.test)).passingMarks;
    submission.isFullyEvaluated = true;
    submission.status = 'evaluated';

    await submission.save();

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

exports.getResult = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.submissionId)
      .populate('test', 'title totalMarks passingMarks showResults showExplanations')
      .populate('registration', 'fullName rollNumber');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    const isEvaluated = submission.status === 'evaluated';

    const response = {
      _id: submission._id,
      test: { title: submission.test.title },
      registration: submission.registration,
      status: submission.status,
      totalTimeTaken: submission.totalTimeTaken,
      startTime: submission.startTime,
      endTime: submission.endTime,
      isEvaluated
    };

    if (isEvaluated) {
      response.totalMarksObtained = submission.totalMarksObtained;
      response.totalMarksPossible = submission.totalMarksPossible;
      response.percentage = submission.percentage;
      response.grade = submission.grade;
      response.isPassed = submission.isPassed;
      response.correctAnswers = submission.correctAnswers;
      response.wrongAnswers = submission.wrongAnswers;
      response.skippedQuestions = submission.skippedQuestions;
      response.accuracy = submission.accuracy;
      response.rank = submission.rank;

      const test = await Test.findById(submission.test._id);
      if (test && test.showResults) {
        let questions = await Question.find({ test: submission.test._id, isActive: true });
        if (test.settings.randomizeQuestions) {
          questions = questions.sort(() => Math.random() - 0.5);
        }

        response.answers = submission.answers.map(ans => {
          const q = questions.find(qu => qu._id.toString() === ans.question.toString());
          const result = {
            questionId: ans.question,
            questionText: q ? q.questionText : '',
            type: q ? q.type : '',
            selectedOptions: ans.selectedOptions,
            textAnswer: ans.textAnswer,
            marksObtained: ans.marksObtained,
            isCorrect: ans.isCorrect,
            teacherComment: ans.teacherComment || ''
          };
          if (test.showExplanations && q) {
            result.correctAnswer = q.options ? q.options.filter(o => o.isCorrect).map(o => o.text) : q.correctAnswer;
            result.explanation = q.explanation;
          }
          return result;
        });
      }
    }

    res.status(200).json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};

exports.getStudentDashboard = async (req, res, next) => {
  try {
    const email = req.query.email;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const registrations = await StudentRegistration.find({ email }).populate('test');
    const registrationIds = registrations.map(r => r._id);
    const submissions = await Submission.find({ registration: { $in: registrationIds } })
      .populate('test', 'title subject className totalMarks passingMarks endDate status');

    const availableTests = await Test.find({ status: 'published', visibility: 'public' })
      .select('-password');

    const upcomingTests = availableTests.filter(t => t.startDate && new Date(t.startDate) > new Date());

    res.status(200).json({
      success: true,
      data: {
        registrations,
        submissions,
        availableTests,
        upcomingTests,
        completedExams: submissions.filter(s => ['submitted', 'auto_submitted', 'evaluated'].includes(s.status)),
        stats: {
          totalExams: submissions.length,
          passedExams: submissions.filter(s => s.isPassed).length,
          averageScore: submissions.length ? (submissions.reduce((a, s) => a + parseFloat(s.percentage), 0) / submissions.length).toFixed(2) : 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
