import { useEffect, useState } from 'react';
import axios from '../services/api';
import LocationMap from '../components/LocationMap';
import Chat from '../components/Chat';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDashboard = async () => {
      try {
        const res = await axios.get('/user/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(res.data.user);
      } catch (err) {
        console.error('Error loading dashboard:', err);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newContact.name || !newContact.phone) {
      alert('Please provide a name and phone number for the contact.');
      return;
    }
    try {
      const res = await axios.post('/user/contacts', newContact, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Update user state to show the new contact immediately
      setUser(prevUser => ({
        ...prevUser,
        emergencyContacts: res.data.contacts,
      }));
      // Clear the form
      setNewContact({ name: '', phone: '', email: '' });
    } catch (err) {
      console.error('Error adding contact:', err);
      alert('Failed to add contact.');
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div style={{
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          padding: '3rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          textAlign: 'center'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(110, 72, 170, 0.2)',
            borderTop: '4px solid var(--primary-color)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return (
      <div className="app-container">
        <div style={{
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          padding: '2rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          textAlign: 'center',
          color: '#d32f2f'
        }}>
          <p>User not found. Please log in again.</p>
          <button className="btn" onClick={() => navigate('/login')} style={{ marginTop: '1rem' }}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="logo">HerShield 🛡</div>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </header>

        <h2>Welcome, {user.name} 👋 ({user.role})</h2>

        <section className="dashboard-section">
          <h3>📞 Emergency Contacts</h3>
          {!user.emergencyContacts || user.emergencyContacts.length === 0 ? (
            <p style={{ 
              color: 'rgba(51, 51, 51, 0.7)',
              fontStyle: 'italic'
            }}>
              No contacts added yet. Add your first emergency contact below.
            </p>
          ) : (
            <ul className="contact-list">
              {user.emergencyContacts.map((c, i) => (
                <li key={i}>
                  <strong>{c.name}</strong> — {c.phone} {c.email ? `— ${c.email}` : ''}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-section">
          <form onSubmit={handleAddContact} className="add-contact-form">
            <input type="text" placeholder="Contact Name" value={newContact.name} onChange={e => setNewContact({ ...newContact, name: e.target.value })} />
            <input type="tel" placeholder="Phone" value={newContact.phone} onChange={e => setNewContact({ ...newContact, phone: e.target.value })} />
            <button type="submit" className="btn">Add Contact</button>
          </form>
        </section>

        <section className="dashboard-section">
          <h3>📍 Location Tracker</h3>
          <LocationMap 
            userId={user._id} 
            userRole={user.role}
            canMarkUnsafe={user.role === 'guardian' || user.role === 'user'}
          />
        </section>

        <section className="dashboard-section">
          <h3>💬 Chat with Guardian</h3>
          {user.role === 'user' && user.emergencyContacts && user.emergencyContacts.length > 0 ? (
            <div style={{
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              marginBottom: '1rem'
            }}>
              <p style={{ fontSize: '0.9rem', color: 'rgba(51, 51, 51, 0.7)' }}>
                💡 Chat is available! For full functionality, ensure your emergency contact is registered as a guardian user.
                You can chat with any user by their email or ID.
              </p>
            </div>
          ) : user.role === 'guardian' ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.18)'
            }}>
              <p>Guardians can chat with users who have added them as emergency contacts.</p>
              <p style={{ fontSize: '0.9rem', marginTop: '1rem', color: 'rgba(51, 51, 51, 0.7)' }}>
                Real-time chat is enabled via Socket.io. Messages are saved to the database.
              </p>
            </div>
          ) : (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.18)'
            }}>
              <p>Add an emergency contact to enable chat functionality.</p>
              <p style={{ fontSize: '0.9rem', marginTop: '1rem', color: 'rgba(51, 51, 51, 0.7)' }}>
                Real-time chat is now enabled! Once you add a contact, you can chat with them instantly.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;