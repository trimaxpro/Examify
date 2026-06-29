const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  registerForTest, getTestQuestions, saveAnswer, autoSave,
  logAntiCheatEvent, submitExam, getSubmissionsForTest,
  getRegistrationsForTest, evaluateSubjective, getResult,
  getStudentDashboard
} = require('../controllers/submissionController');

router.post('/register/:testId', registerForTest);
router.get('/questions/:submissionId', getTestQuestions);
router.put('/answer/:submissionId', saveAnswer);
router.put('/auto-save/:submissionId', autoSave);
router.post('/anti-cheat', logAntiCheatEvent);
router.put('/submit/:submissionId', submitExam);
router.get('/test/:testId', protect, authorize('teacher'), getSubmissionsForTest);
router.get('/registrations/:testId', protect, authorize('teacher'), getRegistrationsForTest);
router.post('/evaluate', protect, authorize('teacher'), evaluateSubjective);
router.get('/result/:submissionId', getResult);
router.get('/student-dashboard', getStudentDashboard);

module.exports = router;
