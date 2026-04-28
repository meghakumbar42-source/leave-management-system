const pool = require('../config/database');
const aiFunctions = require('../utils/aiFunctions');

/**
 * Apply for leave (Employee)
 */
exports.applyLeave = async (req, res) => {
  try {
    const { leave_type, reason, from_date, to_date } = req.body;
    const user_id = req.user.id;

    // Validation
    if (!leave_type || !reason || !from_date || !to_date) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // AI: Analyze the leave reason
    const aiAnalysis = await aiFunctions.analyzeLeaveReason(reason);

    // Prepare leave data for AI suggestion
    const leaveData = { leave_type, from_date, to_date };
    
    // Get user's leave history for AI suggestion
    const leaveHistory = await pool.query(
      'SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = $1) as pending FROM leaves WHERE user_id = $2',
      ['Pending', user_id]
    );
    
    const userHistory = {
      totalLeaves: parseInt(leaveHistory.rows[0].total),
      pendingLeaves: parseInt(leaveHistory.rows[0].pending),
    };

    // AI: Suggest leave decision
    const aiSuggestion = await aiFunctions.suggestLeaveDecision(leaveData, userHistory);

    // Insert leave request
    const newLeave = await pool.query(
      `INSERT INTO leaves (user_id, leave_type, reason, from_date, to_date, ai_suggestion, ai_improved_reason, ai_validity_score) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [
        user_id,
        leave_type,
        reason,
        from_date,
        to_date,
        aiSuggestion.suggestion,
        aiAnalysis.improved_reason,
        aiAnalysis.validity_score,
      ]
    );

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave: newLeave.rows[0],
      ai_analysis: aiAnalysis,
      ai_suggestion: aiSuggestion,
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ error: 'Failed to submit leave application' });
  }
};

/**
 * Get my leaves (Employee)
 */
exports.getMyLeaves = async (req, res) => {
  try {
    const user_id = req.user.id;

    const leaves = await pool.query(
      'SELECT * FROM leaves WHERE user_id = $1 ORDER BY created_at DESC',
      [user_id]
    );

    res.json({
      message: 'Leaves retrieved successfully',
      leaves: leaves.rows,
    });
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ error: 'Failed to retrieve leaves' });
  }
};

/**
 * Get leave balance (Employee)
 */
exports.getLeaveBalance = async (req, res) => {
  try {
    const user_id = req.user.id;
    const currentYear = new Date().getFullYear();

    const balance = await pool.query(
      'SELECT * FROM leave_balances WHERE user_id = $1 AND year = $2',
      [user_id, currentYear]
    );

    if (balance.rows.length === 0) {
      return res.status(404).json({ error: 'Leave balance not found' });
    }

    res.json({
      message: 'Leave balance retrieved successfully',
      balance: balance.rows[0],
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({ error: 'Failed to retrieve leave balance' });
  }
};

/**
 * Get all leaves (HR Admin)
 */
exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await pool.query(
      `SELECT l.*, u.name as user_name, u.email as user_email 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id 
       ORDER BY l.created_at DESC`
    );

    res.json({
      message: 'All leaves retrieved successfully',
      leaves: leaves.rows,
    });
  } catch (error) {
    console.error('Get all leaves error:', error);
    res.status(500).json({ error: 'Failed to retrieve leaves' });
  }
};

/**
 * Approve leave (HR Admin)
 */
exports.approveLeave = async (req, res) => {
  try {
    const { id } = req.params;

    // Get leave details
    const leaveResult = await pool.query(
      `SELECT l.*, u.name as employee_name 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id 
       WHERE l.id = $1`,
      [id]
    );

    if (leaveResult.rows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const leaveDetails = leaveResult.rows[0];

    // AI: Generate professional reply
    const aiReply = await aiFunctions.generateHRReply('Approved', {
      employee_name: leaveDetails.employee_name,
      leave_type: leaveDetails.leave_type,
      from_date: leaveDetails.from_date,
      to_date: leaveDetails.to_date,
    });

    // Update leave status
    const updated = await pool.query(
      'UPDATE leaves SET status = $1, hr_reply = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      ['Approved', aiReply.reply, id]
    );

    res.json({
      message: 'Leave approved successfully',
      leave: updated.rows[0],
      hr_reply: aiReply.reply,
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({ error: 'Failed to approve leave' });
  }
};

/**
 * Reject leave (HR Admin)
 */
exports.rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;

    // Get leave details
    const leaveResult = await pool.query(
      `SELECT l.*, u.name as employee_name 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id 
       WHERE l.id = $1`,
      [id]
    );

    if (leaveResult.rows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const leaveDetails = leaveResult.rows[0];

    // AI: Generate professional reply
    const aiReply = await aiFunctions.generateHRReply('Rejected', {
      employee_name: leaveDetails.employee_name,
      leave_type: leaveDetails.leave_type,
      from_date: leaveDetails.from_date,
      to_date: leaveDetails.to_date,
    });

    // Update leave status
    const updated = await pool.query(
      'UPDATE leaves SET status = $1, hr_reply = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      ['Rejected', aiReply.reply, id]
    );

    res.json({
      message: 'Leave rejected successfully',
      leave: updated.rows[0],
      hr_reply: aiReply.reply,
    });
  } catch (error) {
    console.error('Reject leave error:', error);
    res.status(500).json({ error: 'Failed to reject leave' });
  }
};

/**
 * Get HR Dashboard Analytics
 */
exports.getDashboardAnalytics = async (req, res) => {
  try {
    // Total leaves by status
    const statusStats = await pool.query(
      'SELECT status, COUNT(*) as count FROM leaves GROUP BY status'
    );

    // Leaves per employee
    const employeeStats = await pool.query(
      `SELECT u.name, u.email, COUNT(l.id) as total_leaves,
              COUNT(l.id) FILTER (WHERE l.status = 'Approved') as approved,
              COUNT(l.id) FILTER (WHERE l.status = 'Pending') as pending,
              COUNT(l.id) FILTER (WHERE l.status = 'Rejected') as rejected
       FROM users u
       LEFT JOIN leaves l ON u.id = l.user_id
       WHERE u.role = 'employee'
       GROUP BY u.id, u.name, u.email
       ORDER BY total_leaves DESC`
    );

    // Monthly trends (last 6 months)
    const monthlyTrends = await pool.query(
      `SELECT TO_CHAR(created_at, 'YYYY-MM') as month, COUNT(*) as count
       FROM leaves
       WHERE created_at >= NOW() - INTERVAL '6 months'
       GROUP BY TO_CHAR(created_at, 'YYYY-MM')
       ORDER BY month`
    );

    // Leave type distribution
    const typeDistribution = await pool.query(
      'SELECT leave_type, COUNT(*) as count FROM leaves GROUP BY leave_type'
    );

    // AI: Generate insights
    const allLeaves = await pool.query(
      `SELECT l.*, u.name as user_name 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id`
    );
    
    const aiInsights = await aiFunctions.generateHRInsights(allLeaves.rows);

    res.json({
      message: 'Dashboard analytics retrieved successfully',
      analytics: {
        status_stats: statusStats.rows,
        employee_stats: employeeStats.rows,
        monthly_trends: monthlyTrends.rows,
        type_distribution: typeDistribution.rows,
        ai_insights: aiInsights,
      },
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
};
