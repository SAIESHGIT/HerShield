import { useState } from 'react';
import axios from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e?.preventDefault();
    
    // Validation
    if (!form.name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!form.email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (!form.password.trim()) {
      setError('Please enter a password');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await axios.post('/auth/register', form);
      navigate('/login');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Registration failed. Please try again.';
      const errorDetails = err.response?.data?.details;
      setError(errorDetails ? `${errorMessage} ${errorDetails}` : errorMessage);
      console.error('Registration error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleRegister();
    }
  };

  return (
    <div className="app-container">
      <div className="form-container">
        <h2>Register</h2>
        {error && (
          <div style={{
            background: 'rgba(255, 0, 0, 0.1)',
            color: '#d32f2f',
            padding: '0.75rem',
            borderRadius: '8px',
            marginBottom: '1rem',
            border: '1px solid rgba(255, 0, 0, 0.2)',
            animation: 'fadeIn 0.3s ease-out'
          }}>
            {error}
          </div>
        )}
        <form onSubmit={handleRegister}>
          <input 
            placeholder="Name" 
            value={form.name}
            onChange={e => {
              setForm({ ...form, name: e.target.value });
              setError('');
            }}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <input 
            placeholder="Email" 
            type="email"
            value={form.email}
            onChange={e => {
              setForm({ ...form, email: e.target.value });
              setError('');
            }}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <input 
            placeholder="Password" 
            type="password" 
            value={form.password}
            onChange={e => {
              setForm({ ...form, password: e.target.value });
              setError('');
            }}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <select 
            value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}
            disabled={loading}
          >
            <option value="user">User</option>
            <option value="guardian">Guardian</option>
          </select>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <Link to="/login" className="form-link">Already have an account? Login</Link>
      </div>
    </div>
  );
}

export default Register;