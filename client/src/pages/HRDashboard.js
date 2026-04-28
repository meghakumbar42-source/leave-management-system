import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const API_URL = 'http://localhost:8000/api';

const HRDashboard = () => {
  const { user, logout } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLeaves();
    fetchAnalytics();
  }, []);

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/leaves/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaves(response.data.leaves);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/leaves/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleAction = async (id, action) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/leaves/${action}/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      fetchLeaves();
      fetchAnalytics();
      alert(`Leave ${action.toLowerCase()} successfully!`);
    } catch (error) {
      alert(`Failed to ${action} leave`);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeaves = filter === 'all' 
    ? leaves 
    : leaves.filter(leave => leave.status.toLowerCase() === filter);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Prepare chart data
  const getStatusChartData = () => {
    if (!analytics) return null;
    
    const statusData = {
      labels: ['Pending', 'Approved', 'Rejected'],
      datasets: [
        {
          label: 'Leave Requests',
          data: [
            analytics.status_stats.find(s => s.status === 'Pending')?.count || 0,
            analytics.status_stats.find(s => s.status === 'Approved')?.count || 0,
            analytics.status_stats.find(s => s.status === 'Rejected')?.count || 0,
          ],
          backgroundColor: ['#ffa726', '#66bb6a', '#ef5350'],
          borderWidth: 0,
        },
      ],
    };
    return statusData;
  };

  const getMonthlyChartData = () => {
    if (!analytics || analytics.monthly_trends.length === 0) return null;
    
    return {
      labels: analytics.monthly_trends.map(m => m.month),
      datasets: [
        {
          label: 'Leave Requests',
          data: analytics.monthly_trends.map(m => parseInt(m.count)),
          backgroundColor: 'rgba(102, 126, 234, 0.6)',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 2,
        },
      ],
    };
  };

  const getTypeChartData = () => {
    if (!analytics || analytics.type_distribution.length === 0) return null;
    
    return {
      labels: analytics.type_distribution.map(t => t.leave_type),
      datasets: [
        {
          label: 'Leave Types',
          data: analytics.type_distribution.map(t => parseInt(t.count)),
          backgroundColor: ['#667eea', '#764ba2', '#f093fb'],
          borderWidth: 0,
        },
      ],
    };
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🏢 LeaveBot</h1>
          <p>HR Admin Dashboard</p>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">HR Admin</span>
          </div>
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Analytics Section */}
        {analytics && (
          <>
            {/* Stats Cards */}
            <div className="stats-cards">
              <div className="stat-card">
                <h3>Total Requests</h3>
                <p className="stat-number">{leaves.length}</p>
              </div>
              <div className="stat-card pending">
                <h3>Pending</h3>
                <p className="stat-number">
                  {analytics.status_stats.find(s => s.status === 'Pending')?.count || 0}
                </p>
              </div>
              <div className="stat-card approved">
                <h3>Approved</h3>
                <p className="stat-number">
                  {analytics.status_stats.find(s => s.status === 'Approved')?.count || 0}
                </p>
              </div>
              <div className="stat-card rejected">
                <h3>Rejected</h3>
                <p className="stat-number">
                  {analytics.status_stats.find(s => s.status === 'Rejected')?.count || 0}
                </p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="charts-row">
              <div className="chart-card">
                <h3>Leave Status Distribution</h3>
                {getStatusChartData() && (
                  <Doughnut data={getStatusChartData()} />
                )}
              </div>

              <div className="chart-card">
                <h3>Monthly Leave Trends</h3>
                {getMonthlyChartData() && (
                  <Bar data={getMonthlyChartData()} />
                )}
              </div>

              <div className="chart-card">
                <h3>Leave Type Distribution</h3>
                {getTypeChartData() && (
                  <Doughnut data={getTypeChartData()} />
                )}
              </div>
            </div>

            {/* AI Insights */}
            {analytics.ai_insights && analytics.ai_insights.insights.length > 0 && (
              <div className="card ai-insights">
                <h2>🤖 AI Insights</h2>
                <div className="insights-list">
                  {analytics.ai_insights.insights.map((insight, index) => (
                    <div key={index} className={`insight-item ${insight.type}`}>
                      <span className="insight-icon">
                        {insight.type === 'warning' && '⚠️'}
                        {insight.type === 'action_required' && '🔔'}
                        {insight.type === 'health_concern' && '❤️'}
                        {insight.type === 'summary' && '📊'}
                      </span>
                      <p>{insight.message}</p>
                    </div>
                  ))}
                </div>

                {/* Frequent Leave Takers */}
                {analytics.ai_insights.frequent_leave_takers.length > 0 && (
                  <div className="frequent-takers">
                    <h3>📈 Frequent Leave Takers</h3>
                    <table className="simple-table">
                      <thead>
                        <tr>
                          <th>Employee</th>
                          <th>Total Leaves</th>
                          <th>Sick</th>
                          <th>Casual</th>
                          <th>Pending</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics.ai_insights.frequent_leave_takers.map((emp, idx) => (
                          <tr key={idx}>
                            <td>{emp.name}</td>
                            <td>{emp.totalLeaves}</td>
                            <td>{emp.sickLeaves}</td>
                            <td>{emp.casualLeaves}</td>
                            <td>{emp.pendingLeaves}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Leave Requests Table */}
        <div className="card">
          <div className="card-header">
            <h2>📋 Leave Requests</h2>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>
              <button
                className={`filter-btn ${filter === 'approved' ? 'active' : ''}`}
                onClick={() => setFilter('approved')}
              >
                Approved
              </button>
              <button
                className={`filter-btn ${filter === 'rejected' ? 'active' : ''}`}
                onClick={() => setFilter('rejected')}
              >
                Rejected
              </button>
            </div>
          </div>

          {filteredLeaves.length === 0 ? (
            <p className="no-data">No leave requests found.</p>
          ) : (
            <div className="table-container">
              <table className="leaves-table hr-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason</th>
                    <th>AI Suggestion</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeaves.map((leave) => (
                    <tr key={leave.id}>
                      <td>
                        <div className="employee-info">
                          <strong>{leave.user_name}</strong>
                          <small>{leave.user_email}</small>
                        </div>
                      </td>
                      <td>{leave.leave_type}</td>
                      <td>{formatDate(leave.from_date)}</td>
                      <td>{formatDate(leave.to_date)}</td>
                      <td className="reason-cell">{leave.reason}</td>
                      <td>
                        {leave.ai_suggestion && (
                          <span className={`ai-badge ${leave.ai_suggestion.toLowerCase()}`}>
                            {leave.ai_suggestion}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${
                          leave.status === 'Approved' ? 'status-approved' :
                          leave.status === 'Rejected' ? 'status-rejected' :
                          'status-pending'
                        }`}>
                          {leave.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {leave.status === 'Pending' && (
                          <>
                            <button
                              className="btn-approve"
                              onClick={() => handleAction(leave.id, 'approve')}
                              disabled={loading}
                            >
                              ✓ Approve
                            </button>
                            <button
                              className="btn-reject"
                              onClick={() => handleAction(leave.id, 'reject')}
                              disabled={loading}
                            >
                              ✕ Reject
                            </button>
                          </>
                        )}
                      </td>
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

export default HRDashboard;
