const Test = require('../models/Test');
const Question = require('../models/Question');
const Submission = require('../models/Submission');
const StudentRegistration = require('../models/StudentRegistration');

exports.createTest = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;
    const test = await Test.create(req.body);
    res.status(201).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.getTests = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, status, subject, className, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const query = { createdBy: req.user.id };
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { subject: { $regex: search, $options: 'i' } }];
    if (status) query.status = status;
    if (subject) query.subject = subject;
    if (className) query.className = className;

    const total = await Test.countDocuments(query);
    const tests = await Test.find(query)
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: tests,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getTestById = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    res.status(200).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.updateTest = async (req, res, next) => {
  try {
    let test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.deleteTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Question.deleteMany({ test: req.params.id });
    await Submission.deleteMany({ test: req.params.id });
    await StudentRegistration.deleteMany({ test: req.params.id });
    await Test.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Test deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.publishTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const questionCount = await Question.countDocuments({ test: req.params.id, isActive: true });
    if (questionCount === 0) {
      return res.status(400).json({ success: false, message: 'Cannot publish test without questions' });
    }

    test.status = 'published';
    test.publishedAt = new Date();
    test.questionCount = questionCount;
    await test.save();

    res.status(200).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.unpublishTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    test.status = 'draft';
    await test.save();

    res.status(200).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.archiveTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    test.status = 'archived';
    await test.save();

    res.status(200).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

exports.duplicateTest = async (req, res, next) => {
  try {
    const original = await Test.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    const duplicateData = original.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    duplicateData.title = `${original.title} (Copy)`;
    duplicateData.status = 'draft';
    duplicateData.createdBy = req.user.id;

    const newTest = await Test.create(duplicateData);

    const questions = await Question.find({ test: original._id });
    for (const q of questions) {
      const qData = q.toObject();
      delete qData._id;
      delete qData.createdAt;
      delete qData.updatedAt;
      qData.test = newTest._id;
      await Question.create(qData);
    }

    newTest.questionCount = questions.length;
    await newTest.save();

    res.status(201).json({ success: true, data: newTest });
  } catch (error) {
    next(error);
  }
};

exports.getPublicTests = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, subject, className } = req.query;

    const query = { status: 'published', visibility: 'public' };
    const now = new Date();
    query.$or = [
      { endDate: null },
      { endDate: { $gte: now } }
    ];

    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { subject: { $regex: search, $options: 'i' } }];
    if (subject) query.subject = subject;
    if (className) query.className = className;

    const total = await Test.countDocuments(query);
    const tests = await Test.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-password');

    res.status(200).json({
      success: true,
      data: tests,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit), limit: parseInt(limit) }
    });
  } catch (error) {
    next(error);
  }
};

exports.getTestAnalytics = async (req, res, next) => {
  try {
    const testId = req.params.id;
    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }

    const registrations = await StudentRegistration.find({ test: testId });
    const submissions = await Submission.find({ test: testId });

    const completedSubmissions = submissions.filter(s => s.status !== 'in_progress');
    const scores = completedSubmissions.map(s => s.totalMarksObtained);

    const analytics = {
      totalRegistrations: registrations.length,
      totalSubmissions: submissions.length,
      completedSubmissions: completedSubmissions.length,
      inProgressSubmissions: submissions.filter(s => s.status === 'in_progress').length,
      averageScore: scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0,
      highestScore: scores.length ? Math.max(...scores) : 0,
      lowestScore: scores.length ? Math.min(...scores) : 0,
      passPercentage: scores.length ? ((completedSubmissions.filter(s => s.isPassed).length / completedSubmissions.length) * 100).toFixed(2) : 0,
      averageTimeTaken: completedSubmissions.length ? (completedSubmissions.reduce((a, b) => a + b.totalTimeTaken, 0) / completedSubmissions.length).toFixed(0) : 0,
      scoreDistribution: calculateScoreDistribution(scores, test.totalMarks),
      statusBreakdown: {
        registered: registrations.filter(r => r.status === 'registered').length,
        started: registrations.filter(r => r.status === 'started').length,
        completed: registrations.filter(r => r.status === 'completed').length,
        abandoned: registrations.filter(r => r.status === 'abandoned').length
      }
    };

    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
};

function calculateScoreDistribution(scores, totalMarks) {
  if (!scores.length) return [];
  const ranges = [];
  const step = Math.ceil(totalMarks / 5);
  for (let i = 0; i < totalMarks; i += step) {
    const rangeEnd = Math.min(i + step, totalMarks);
    ranges.push({
      label: `${i}-${rangeEnd}`,
      count: scores.filter(s => s >= i && s < rangeEnd).length
    });
  }
  return ranges;
}

exports.getDashboardStats = async (req, res, next) => {
  try {
    const teacherId = req.user.id;

    const totalTests = await Test.countDocuments({ createdBy: teacherId });
    const publishedTests = await Test.countDocuments({ createdBy: teacherId, status: 'published' });
    const draftTests = await Test.countDocuments({ createdBy: teacherId, status: 'draft' });
    const archivedTests = await Test.countDocuments({ createdBy: teacherId, status: 'archived' });

    const teacherTests = await Test.find({ createdBy: teacherId }).select('_id');
    const testIds = teacherTests.map(t => t._id);

    const totalStudents = await StudentRegistration.countDocuments({ test: { $in: testIds } });
    const totalSubmissions = await Submission.countDocuments({ test: { $in: testIds } });
    const completedSubmissions = await Submission.countDocuments({ test: { $in: testIds }, status: { $in: ['submitted', 'auto_submitted'] } });
    const pendingEvaluations = await Submission.countDocuments({ test: { $in: testIds }, status: 'submitted' });

    const allSubmissions = await Submission.find({ test: { $in: testIds }, status: { $in: ['submitted', 'auto_submitted', 'evaluated'] } });
    const scores = allSubmissions.map(s => s.totalMarksObtained);

    const recentTests = await Test.find({ createdBy: teacherId }).sort({ updatedAt: -1 }).limit(5);

    const recentSubmissions = await Submission.find({ test: { $in: testIds } })
      .populate('test', 'title')
      .populate('registration', 'fullName rollNumber')
      .sort({ updatedAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        totalTests,
        publishedTests,
        draftTests,
        archivedTests,
        totalStudents,
        totalSubmissions,
        completedSubmissions,
        pendingEvaluations,
        averageScore: scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0,
        highestScore: scores.length ? Math.max(...scores) : 0,
        lowestScore: scores.length ? Math.min(...scores) : 0,
        passPercentage: allSubmissions.length ? ((allSubmissions.filter(s => s.isPassed).length / allSubmissions.length) * 100).toFixed(2) : 0,
        recentTests,
        recentSubmissions
      }
    });
  } catch (error) {
    next(error);
  }
};
