import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Shield, LogOut, CheckCircle2, UserCircle, Plus, Trash2 } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');
  const [token, setToken] = useState('');
  
  const [actionLog, setActionLog] = useState('Awaiting actions...');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('username');
    const storedRole = localStorage.getItem('role');

    if (!storedToken) {
      navigate('/login');
      return;
    }

    setToken(storedToken);
    setUsername(storedUser);
    setRole(storedRole);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const executeCall = async (endpoint, method = 'GET') => {
    setLoading(true);
    setError('');
    setActionLog('Processing...');
    
    try {
      const response = await axios({
        method,
        url: `/api${endpoint}`,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setActionLog(JSON.stringify(response.data, null, 2));
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setError('403 Forbidden: You do not have permission to access this endpoint.');
      } else {
        setError(err.response?.data?.message || 'An error occurred during the request.');
      }
      setActionLog('Action failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-brand">
          <Shield size={24} />
          <span>SecurePortal</span>
        </div>
        <div className="nav-links">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: '1rem' }}>
            <span className="status-dot"></span>
            <span style={{ fontSize: '0.875rem' }}>Connected</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <div className="main-content" style={{ flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome back, {username}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Your current assigned role is: <span className="user-badge">{role}</span>
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ width: '100%', maxWidth: '1000px' }}>
            {error}
          </div>
        )}

        <div className="dashboard-grid">
          
          <div className="dashboard-card">
            <div className="card-header">
              <UserCircle size={24} className="text-primary" />
              <h3 style={{ margin: 0 }}>Employee Access</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Access your personal employee profile data. Accessible by both USER and ADMIN roles.
            </p>
            <button 
              className="btn btn-outline" 
              style={{ width: '100%' }}
              onClick={() => executeCall('/employee/profile', 'GET')}
              disabled={loading}
            >
              Get Profile
            </button>
          </div>

          <div className="dashboard-card">
            <div className="card-header">
              <Plus size={24} style={{ color: 'var(--success)' }} />
              <h3 style={{ margin: 0 }}>Admin Action: Add</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Execute privileged addition. Accessible strictly by ADMIN roles.
            </p>
            <button 
              className="btn btn-outline" 
              style={{ width: '100%', borderColor: 'rgba(16, 185, 129, 0.5)' }}
              onClick={() => executeCall('/admin/add', 'POST')}
              disabled={loading}
            >
              Execute Add
            </button>
          </div>

          <div className="dashboard-card">
            <div className="card-header">
              <Trash2 size={24} style={{ color: 'var(--danger)' }} />
              <h3 style={{ margin: 0 }}>Admin Action: Delete</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Execute privileged deletion. Accessible strictly by ADMIN roles.
            </p>
            <button 
              className="btn btn-danger" 
              style={{ width: '100%' }}
              onClick={() => executeCall('/admin/delete', 'DELETE')}
              disabled={loading}
            >
              Execute Delete
            </button>
          </div>

        </div>

        <div className="glass-card" style={{ maxWidth: '1000px', marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={20} className="text-primary" />
            Response Viewer
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Observe backend JSON responses based on your current JWT role authorization.
          </p>
          <pre className="action-log">
            {actionLog}
          </pre>
        </div>

      </div>
    </>
  );
}
