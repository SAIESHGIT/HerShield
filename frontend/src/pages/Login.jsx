import { useState } from 'react';
import axios from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e?.preventDefault();
    
    // Validation
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await axios.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Login failed. Please check your credentials.';
      const errorDetails = err.response?.data?.details;
      setError(errorDetails ? `${errorMessage} ${errorDetails}` : errorMessage);
      console.error('Login error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="app-container">
      <div className="form-container">
        <h2>Login</h2>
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
        <form onSubmit={handleLogin}>
          <input 
            placeholder="Email" 
            type="email"
            value={email}
            onChange={e => {
              setEmail(e.target.value);
              setError('');
            }}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <input 
            placeholder="Password" 
            type="password" 
            value={password}
            onChange={e => {
              setPassword(e.target.value);
              setError('');
            }}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <Link to="/register" className="form-link">Don't have an account? Sign Up</Link>
      </div>
    </div>
  );
}

export default Login;