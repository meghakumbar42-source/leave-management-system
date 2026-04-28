/**
 * AI Utility Functions for Leave Management System
 * These functions simulate AI-powered features using dummy logic
 * Structure is ready for real API integration (OpenAI, etc.)
 */

const AI_API_KEY = process.env.AI_API_KEY || "DUMMY_OPENAI_KEY";

/**
 * Analyze leave reason and provide improvements
 * @param {string} reason - The leave reason provided by employee
 * @returns {object} - Improved reason, validity score, and feedback
 */
async function analyzeLeaveReason(reason) {
  // TODO: Replace with actual OpenAI API call
  // Example: const response = await openai.chat.completions.create({...})
  
  console.log(`🤖 AI: Analyzing leave reason with API key: ${AI_API_KEY}`);
  
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Dummy AI logic for analysis
  const wordCount = reason.split(' ').length;
  let validityScore = 5; // Base score
  let improvedReason = reason;
  let feedback = '';
  
  // Analyze reason quality
  if (wordCount < 5) {
    validityScore = 3;
    improvedReason = `I am requesting leave due to ${reason.toLowerCase()}. This requires my immediate attention and I will ensure all pending tasks are completed before my absence.`;
    feedback = 'Reason is too brief. Please provide more details.';
  } else if (reason.toLowerCase().includes('sick') || reason.toLowerCase().includes('medical')) {
    validityScore = 9;
    improvedReason = `I am requesting sick leave due to medical reasons. I have attached the necessary documentation and will be unavailable during this period. I have arranged for my responsibilities to be covered.`;
    feedback = 'Valid medical reason. Well-structured.';
  } else if (reason.toLowerCase().includes('family') || reason.toLowerCase().includes('emergency')) {
    validityScore = 8;
    improvedReason = `I am requesting emergency leave due to an urgent family matter that requires my immediate presence. I will ensure a smooth handover of my current responsibilities.`;
    feedback = 'Legitimate emergency reason. Appropriate detail level.';
  } else if (reason.toLowerCase().includes('vacation') || reason.toLowerCase().includes('personal')) {
    validityScore = 6;
    improvedReason = `I am requesting personal leave for planned time off. I have completed my current deliverables and will ensure all ongoing projects are properly documented before my absence.`;
    feedback = 'Personal reason acceptable. Consider providing more context.';
  } else {
    validityScore = 7;
    improvedReason = `I am requesting leave for the following reason: ${reason}. I have ensured that my current tasks are up to date and will be available for urgent matters if needed.`;
    feedback = 'Reason is acceptable. Could be more specific.';
  }
  
  // Check for professionalism
  if (reason.includes('!') || reason.toLowerCase().includes('urgent')) {
    validityScore -= 1;
  }
  
  // Ensure score is between 1-10
  validityScore = Math.max(1, Math.min(10, validityScore));
  
  return {
    original_reason: reason,
    improved_reason: improvedReason,
    validity_score: validityScore,
    feedback: feedback,
    ai_model: 'dummy-ai-v1',
  };
}

/**
 * Suggest leave approval decision based on employee history
 * @param {object} leaveData - Current leave request data
 * @param {object} userHistory - User's leave history and patterns
 * @returns {object} - Suggestion and confidence score
 */
async function suggestLeaveDecision(leaveData, userHistory) {
  // TODO: Replace with actual ML/AI model
  console.log(`🤖 AI: Generating leave decision suggestion`);
  
  await new Promise(resolve => setTimeout(resolve, 400));
  
  let suggestion = 'Review';
  let confidence = 70;
  let reasoning = '';
  
  const totalLeavesTaken = userHistory.totalLeaves || 0;
  const pendingLeaves = userHistory.pendingLeaves || 0;
  const leaveType = leaveData.leave_type;
  const duration = Math.ceil((new Date(leaveData.to_date) - new Date(leaveData.from_date)) / (1000 * 60 * 60 * 24)) + 1;
  
  // AI Decision Logic
  if (totalLeavesTaken < 5 && duration <= 3) {
    suggestion = 'Approve';
    confidence = 90;
    reasoning = 'Employee has good attendance record and short leave duration.';
  } else if (totalLeavesTaken > 15) {
    suggestion = 'Reject';
    confidence = 75;
    reasoning = 'Employee has exceeded typical leave allowance. Manual review recommended.';
  } else if (leaveType === 'Sick' && duration <= 5) {
    suggestion = 'Approve';
    confidence = 85;
    reasoning = 'Sick leave within reasonable duration. Should be approved.';
  } else if (duration > 10) {
    suggestion = 'Review';
    confidence = 60;
    reasoning = 'Extended leave period requires HR review and planning.';
  } else if (pendingLeaves > 2) {
    suggestion = 'Reject';
    confidence = 80;
    reasoning = 'Employee has multiple pending leave requests. Evaluate priority.';
  } else {
    suggestion = 'Review';
    confidence = 65;
    reasoning = 'Standard case. HR should review based on current workload.';
  }
  
  return {
    suggestion: suggestion,
    confidence: confidence,
    reasoning: reasoning,
    leave_duration_days: duration,
    ai_model: 'dummy-ai-v1',
  };
}

/**
 * Generate HR insights from leave data
 * @param {array} leavesData - Array of leave records
 * @returns {object} - Insights and analytics summary
 */
async function generateHRInsights(leavesData) {
  // TODO: Replace with actual AI analytics
  console.log(`🤖 AI: Generating HR insights from ${leavesData.length} records`);
  
  await new Promise(resolve => setTimeout(resolve, 600));
  
  const insights = [];
  const employeeStats = {};
  
  // Analyze patterns
  leavesData.forEach(leave => {
    if (!employeeStats[leave.user_name]) {
      employeeStats[leave.user_name] = {
        totalLeaves: 0,
        sickLeaves: 0,
        casualLeaves: 0,
        pendingLeaves: 0,
      };
    }
    
    employeeStats[leave.user_name].totalLeaves++;
    if (leave.leave_type === 'Sick') employeeStats[leave.user_name].sickLeaves++;
    if (leave.leave_type === 'Casual') employeeStats[leave.user_name].casualLeaves++;
    if (leave.status === 'Pending') employeeStats[leave.user_name].pendingLeaves++;
  });
  
  // Generate insights
  Object.entries(employeeStats).forEach(([name, stats]) => {
    if (stats.totalLeaves >= 5) {
      insights.push({
        type: 'warning',
        message: `${name} has taken ${stats.totalLeaves} leaves this period. Consider reviewing attendance pattern.`,
        employee: name,
      });
    }
    
    if (stats.pendingLeaves >= 2) {
      insights.push({
        type: 'action_required',
        message: `${name} has ${stats.pendingLeaves} pending leave requests awaiting review.`,
        employee: name,
      });
    }
    
    if (stats.sickLeaves > stats.casualLeaves * 2) {
      insights.push({
        type: 'health_concern',
        message: `${name} has taken ${stats.sickLeaves} sick leaves. May require wellness check-in.`,
        employee: name,
      });
    }
  });
  
  // Overall statistics
  const totalLeaves = leavesData.length;
  const approvedCount = leavesData.filter(l => l.status === 'Approved').length;
  const rejectionRate = totalLeaves > 0 ? ((totalLeaves - approvedCount) / totalLeaves * 100).toFixed(1) : 0;
  
  insights.push({
    type: 'summary',
    message: `Total leave requests: ${totalLeaves}. Approval rate: ${(100 - rejectionRate).toFixed(1)}%.`,
  });
  
  return {
    insights: insights,
    total_requests: totalLeaves,
    approval_rate: (100 - rejectionRate).toFixed(1),
    frequent_leave_takers: Object.entries(employeeStats)
      .sort((a, b) => b[1].totalLeaves - a[1].totalLeaves)
      .slice(0, 5)
      .map(([name, stats]) => ({ name, ...stats })),
    ai_model: 'dummy-ai-v1',
  };
}

/**
 * Generate professional HR reply for leave decisions
 * @param {string} status - Approval status (Approved/Rejected)
 * @param {object} leaveDetails - Leave request details
 * @returns {string} - Professional reply message
 */
async function generateHRReply(status, leaveDetails) {
  // TODO: Replace with actual AI text generation
  console.log(`🤖 AI: Generating HR reply for ${status} decision`);
  
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const employeeName = leaveDetails.employee_name || 'Employee';
  const leaveType = leaveDetails.leave_type || 'leave';
  const fromDate = leaveDetails.from_date || 'specified dates';
  const toDate = leaveDetails.to_date || 'specified dates';
  
  let reply = '';
  
  if (status === 'Approved') {
    const replies = [
      `Dear ${employeeName},\n\nYour ${leaveType} leave request from ${fromDate} to ${toDate} has been approved. Please ensure all pending tasks are handed over before your leave. We wish you a pleasant time off.\n\nBest regards,\nHR Department`,
      
      `Hello ${employeeName},\n\nWe are pleased to inform you that your leave application for ${leaveType} leave (${fromDate} to ${toDate}) has been approved. Please coordinate with your team manager for work coverage during your absence.\n\nRegards,\nHR Team`,
    ];
    reply = replies[Math.floor(Math.random() * replies.length)];
  } else {
    const replies = [
      `Dear ${employeeName},\n\nAfter careful review, we regret to inform you that your ${leaveType} leave request from ${fromDate} to ${toDate} cannot be approved at this time due to current workload and staffing requirements. Please discuss alternative arrangements with your supervisor.\n\nBest regards,\nHR Department`,
      
      `Hello ${employeeName},\n\nYour leave application for ${leaveType} leave (${fromDate} to ${toDate}) has been reviewed. Unfortunately, we are unable to approve this request due to operational requirements. We encourage you to resubmit for alternative dates if possible.\n\nRegards,\nHR Team`,
    ];
    reply = replies[Math.floor(Math.random() * replies.length)];
  }
  
  return {
    reply: reply,
    status: status,
    ai_model: 'dummy-ai-v1',
  };
}

module.exports = {
  analyzeLeaveReason,
  suggestLeaveDecision,
  generateHRInsights,
  generateHRReply,
};
