import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

// Live Counter Component
function LiveCounter({ end, duration = 2000, suffix = '', prefix = '' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const currentCount = Math.floor(progress * end);
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

function LandingPage() {
  const [liveUsers, setLiveUsers] = useState(1247);
  const [alertsSent, setAlertsSent] = useState(8934);
  const [locationsShared, setLocationsShared] = useState(15678);
  const [activeGuardians, setActiveGuardians] = useState(342);

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers(prev => prev + Math.floor(Math.random() * 3));
      setAlertsSent(prev => prev + Math.floor(Math.random() * 5));
      setLocationsShared(prev => prev + Math.floor(Math.random() * 8));
      setActiveGuardians(prev => prev + Math.floor(Math.random() * 2));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "College Student",
      image: "👩‍🎓",
      text: "HerShield has given me so much peace of mind. I can share my location with my parents when I'm walking home late, and the instant SOS feature is a lifesaver.",
      rating: 5
    },
    {
      name: "Priya Sharma",
      role: "Working Professional",
      image: "👩‍💼",
      text: "As someone who travels frequently for work, HerShield's real-time location sharing and unsafe area alerts help me stay safe in unfamiliar places.",
      rating: 5
    },
    {
      name: "Emily Chen",
      role: "Guardian",
      image: "👩‍👧",
      text: "I love being able to see my daughter's location in real-time and chat with her instantly. It's like having a safety net that's always there.",
      rating: 5
    },
    {
      name: "Maria Rodriguez",
      role: "Night Shift Worker",
      image: "👩‍⚕️",
      text: "Working night shifts can be scary, but HerShield makes me feel protected. The emergency contacts feature is incredibly reliable.",
      rating: 5
    }
  ];

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="logo">HerShield 🛡</div>
        <div className="nav-buttons">
          <Link to="/login" className="btn btn-secondary">Login</Link>
          <Link to="/register" className="btn">Sign Up</Link>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <h1>Your Safety, Reimagined.</h1>
          <p>
            HerShield is a personal safety network designed for women, providing peace of mind through smart, real-time tools that keep you connected to those who care.
          </p>
          <Link to="/register" className="btn">Get Started for Free</Link>
        </section>

        {/* Live Stats Section */}
        <section className="stats-section">
          <div className="stats-container">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-number">
                <LiveCounter end={liveUsers} suffix="+" />
              </div>
              <div className="stat-label">Active Users</div>
              <div className="stat-live">● Live</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🚨</div>
              <div className="stat-number">
                <LiveCounter end={alertsSent} suffix="+" />
              </div>
              <div className="stat-label">Alerts Sent</div>
              <div className="stat-live">● Live</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📍</div>
              <div className="stat-number">
                <LiveCounter end={locationsShared} suffix="+" />
              </div>
              <div className="stat-label">Locations Shared</div>
              <div className="stat-live">● Live</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🛡️</div>
              <div className="stat-number">
                <LiveCounter end={activeGuardians} suffix="+" />
              </div>
              <div className="stat-label">Active Guardians</div>
              <div className="stat-live">● Live</div>
            </div>
          </div>
        </section>

        <section className="features-section">
          <h2>What HerShield Offers</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>🚨 Instant SOS Alerts</h3>
              <p>With a single tap, send an emergency alert with your live location to your designated guardians and emergency contacts.</p>
            </div>
            <div className="feature-card">
              <h3>📍 Real-Time Location Sharing</h3>
              <p>Let trusted friends and family see your location in real-time, so they know you're safe on your journey.</p>
            </div>
            <div className="feature-card">
              <h3>📞 Emergency Contact Network</h3>
              <p>Build a reliable network of emergency contacts who are notified instantly when you need help.</p>
            </div>
            <div className="feature-card">
              <h3>💬 Secure Guardian Chat</h3>
              <p>Communicate directly and securely with your guardians through an integrated chat, ensuring help is just a message away.</p>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="testimonials-section">
          <h2>Trusted by Thousands</h2>
          <p className="testimonials-subtitle">See what our users are saying about HerShield</p>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-header">
                  <div className="testimonial-avatar">{testimonial.image}</div>
                  <div className="testimonial-info">
                    <div className="testimonial-name">{testimonial.name}</div>
                    <div className="testimonial-role">{testimonial.role}</div>
                  </div>
                </div>
                <div className="testimonial-rating">
                  {'⭐'.repeat(testimonial.rating)}
                </div>
                <div className="testimonial-text">"{testimonial.text}"</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ 
        textAlign: 'center', 
        padding: '2rem', 
        marginTop: '4rem', 
        color: 'rgba(255, 255, 255, 0.9)',
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.18)',
        position: 'relative',
        zIndex: 1
      }}>
        <p style={{ 
          margin: 0,
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
          animation: 'fadeIn 1.5s ease-out'
        }}>
          &copy; {new Date().getFullYear()} HerShield. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;