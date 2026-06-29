const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createQuestion, getQuestions, getQuestionById, updateQuestion,
  deleteQuestion, reorderQuestions, bulkImportQuestions
} = require('../controllers/questionController');

router.post('/test/:testId', protect, authorize('teacher'), createQuestion);
router.get('/test/:testId', getQuestions);
router.get('/:id', getQuestionById);
router.put('/:id', protect, authorize('teacher'), updateQuestion);
router.delete('/:id', protect, authorize('teacher'), deleteQuestion);
router.put('/reorder/:testId', protect, authorize('teacher'), reorderQuestions);
router.post('/bulk-import/:testId', protect, authorize('teacher'), bulkImportQuestions);

module.exports = router;
