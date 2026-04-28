const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { authenticateToken, requireEmployee, requireHR } = require('../middleware/auth');

// Employee Routes
// POST /api/leaves/apply - Apply for leave
router.post('/apply', authenticateToken, requireEmployee, leaveController.applyLeave);

// GET /api/leaves/my - Get my leave history
router.get('/my', authenticateToken, requireEmployee, leaveController.getMyLeaves);

// GET /api/leaves/balance - Get my leave balance
router.get('/balance', authenticateToken, requireEmployee, leaveController.getLeaveBalance);

// HR Admin Routes
// GET /api/leaves/all - Get all leave requests
router.get('/all', authenticateToken, requireHR, leaveController.getAllLeaves);

// PUT /api/leaves/approve/:id - Approve leave
router.put('/approve/:id', authenticateToken, requireHR, leaveController.approveLeave);

// PUT /api/leaves/reject/:id - Reject leave
router.put('/reject/:id', authenticateToken, requireHR, leaveController.rejectLeave);

// GET /api/leaves/analytics - Get dashboard analytics
router.get('/analytics', authenticateToken, requireHR, leaveController.getDashboardAnalytics);

module.exports = router;
