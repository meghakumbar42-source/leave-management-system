import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const API_URL = 'http://localhost:8000/api';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState(null);
  const [formData, setFormData] = useState({
    leave_type: 'Sick',
    reason: '',
    from_date: '',
    to_date: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState(null);

  // Fetch leaves and balance on mount
  useEffect(() => {
    fetchLeaves();
    fetchBalance();
  }, []);

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/leaves/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaves(response.data.leaves);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const fetchBalance = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/leaves/balance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBalance(response.data.balance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setAiAnalysis(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/leaves/apply`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage('✅ Leave application submitted successfully!');
      setAiAnalysis(response.data.ai_analysis);
      setFormData({ leave_type: 'Sick', reason: '', from_date: '', to_date: '' });
      fetchLeaves();
      fetchBalance();
    } catch (error) {
      setMessage('❌ ' + (error.response?.data?.error || 'Failed to submit leave'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'status-approved';
      case 'Rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🏢 LeaveBot</h1>
          <p>Employee Dashboard</p>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">Employee</span>
          </div>
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Leave Balance Cards */}
        {balance && (
          <div className="balance-cards">
            <div className="balance-card sick">
              <div className="balance-icon">🏥</div>
              <div className="balance-info">
                <h3>Sick Leave</h3>
                <p className="balance-number">{balance.sick_leaves}</p>
                <p className="balance-label">days remaining</p>
              </div>
            </div>

            <div className="balance-card casual">
              <div className="balance-icon">🏖️</div>
              <div className="balance-info">
                <h3>Casual Leave</h3>
                <p className="balance-number">{balance.casual_leaves}</p>
                <p className="balance-label">days remaining</p>
              </div>
            </div>

            <div className="balance-card earned">
              <div className="balance-icon">⭐</div>
              <div className="balance-info">
                <h3>Earned Leave</h3>
                <p className="balance-number">{balance.earned_leaves}</p>
                <p className="balance-label">days remaining</p>
              </div>
            </div>
          </div>
        )}

        {/* Apply Leave Form */}
        <div className="card">
          <h2>📝 Apply for Leave</h2>
          {message && <div className="message">{message}</div>}
          
          <form onSubmit={handleSubmit} className="leave-form">
            <div className="form-row">
              <div className="form-group">
                <label>Leave Type</label>
                <select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleChange}
                  required
                >
                  <option value="Sick">Sick Leave</option>
                  <option value="Casual">Casual Leave</option>
                  <option value="Earned">Earned Leave</option>
                </select>
              </div>

              <div className="form-group">
                <label>From Date</label>
                <input
                  type="date"
                  name="from_date"
                  value={formData.from_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>To Date</label>
                <input
                  type="date"
                  name="to_date"
                  value={formData.to_date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Reason</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                placeholder="Please provide a detailed reason for your leave request..."
                rows="4"
                required
              />
            </div>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Leave Request'}
            </button>
          </form>

          {/* AI Analysis Result */}
          {aiAnalysis && (
            <div className="ai-result">
              <h3>🤖 AI Analysis</h3>
              <div className="ai-metric">
                <span className="metric-label">Validity Score:</span>
                <span className={`metric-value ${aiAnalysis.validity_score >= 7 ? 'good' : 'warning'}`}>
                  {aiAnalysis.validity_score}/10
                </span>
              </div>
              <div className="ai-feedback">
                <strong>AI Feedback:</strong> {aiAnalysis.feedback}
              </div>
              <div className="ai-improved">
                <strong>Improved Version:</strong>
                <p>{aiAnalysis.improved_reason}</p>
              </div>
            </div>
          )}
        </div>

        {/* Leave History */}
        <div className="card">
          <h2>📋 My Leave History</h2>
          
          {leaves.length === 0 ? (
            <p className="no-data">No leave requests yet.</p>
          ) : (
            <div className="table-container">
              <table className="leaves-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>AI Score</th>
                    <th>Status</th>
                    <th>Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave.id}>
                      <td>{leave.leave_type}</td>
                      <td>{formatDate(leave.from_date)}</td>
                      <td>{formatDate(leave.to_date)}</td>
                      <td className="reason-cell">{leave.reason}</td>
                      <td>
                        <span className={`score-badge ${leave.ai_validity_score >= 7 ? 'good' : 'warning'}`}>
                          {leave.ai_validity_score}/10
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td>{formatDate(leave.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
