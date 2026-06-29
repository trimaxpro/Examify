const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createTest, getTests, getTestById, updateTest, deleteTest,
  publishTest, unpublishTest, archiveTest, duplicateTest,
  getPublicTests, getTestAnalytics, getDashboardStats
} = require('../controllers/testController');

router.get('/public', getPublicTests);
router.get('/dashboard-stats', protect, authorize('teacher'), getDashboardStats);
router.post('/', protect, authorize('teacher'), createTest);
router.get('/', protect, authorize('teacher'), getTests);
router.get('/:id', protect, getTestById);
router.put('/:id', protect, authorize('teacher'), updateTest);
router.delete('/:id', protect, authorize('teacher'), deleteTest);
router.put('/:id/publish', protect, authorize('teacher'), publishTest);
router.put('/:id/unpublish', protect, authorize('teacher'), unpublishTest);
router.put('/:id/archive', protect, authorize('teacher'), archiveTest);
router.post('/:id/duplicate', protect, authorize('teacher'), duplicateTest);
router.get('/:id/analytics', protect, authorize('teacher'), getTestAnalytics);

module.exports = router;
