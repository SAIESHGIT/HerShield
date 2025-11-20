import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from '../services/api';

function Chat({ currentUserId, guardianId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!currentUserId || !guardianId) return;

    // Initialize Socket.io connection
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected to chat server');
      newSocket.emit('join-room', currentUserId);
      setSocket(newSocket);
    });

    newSocket.on('receive-message', (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from chat server');
    });

    // Fetch previous messages
    const fetchMessages = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/messages/${guardianId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error('Error fetching messages:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    return () => {
      newSocket.close();
    };
  }, [currentUserId, guardianId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    const messageData = {
      from: currentUserId,
      to: guardianId,
      content: newMessage.trim()
    };

    socket.emit('send-message', messageData);
    setNewMessage('');
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center',
        background: 'rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.18)'
      }}>
        <p>Loading chat...</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '400px',
      background: 'rgba(255, 255, 255, 0.2)',
      backdropFilter: 'blur(10px)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.18)',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.18)',
        background: 'rgba(110, 72, 170, 0.1)',
        fontWeight: 'bold',
        color: 'var(--primary-color)'
      }}>
        💬 Chat with Guardian
        {socket && socket.connected && (
          <span style={{ 
            float: 'right', 
            fontSize: '0.8rem', 
            color: '#4caf50',
            fontWeight: 'normal'
          }}>● Online</span>
        )}
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem'
      }}>
        {messages.length === 0 ? (
          <p style={{ 
            textAlign: 'center', 
            color: 'rgba(51, 51, 51, 0.6)',
            fontStyle: 'italic',
            marginTop: '2rem'
          }}>
            No messages yet. Start the conversation!
          </p>
        ) : (
          messages.map((msg, i) => {
            const isOwn = msg.from === currentUserId || msg.from?._id === currentUserId;
            return (
              <div
                key={i}
                style={{
                  alignSelf: isOwn ? 'flex-end' : 'flex-start',
                  maxWidth: '70%',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  background: isOwn 
                    ? 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-color-light) 100%)'
                    : 'rgba(255, 255, 255, 0.3)',
                  color: isOwn ? 'white' : 'var(--text-color)',
                  animation: 'fadeIn 0.3s ease-out'
                }}
              >
                <div style={{ marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                  {msg.content}
                </div>
                <div style={{ 
                  fontSize: '0.7rem', 
                  opacity: 0.7,
                  textAlign: 'right'
                }}>
                  {new Date(msg.timestamp || Date.now()).toLocaleTimeString()}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} style={{
        padding: '1rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.18)',
        display: 'flex',
        gap: '0.5rem'
      }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '0.75rem',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(5px)',
            fontSize: '1rem',
            color: 'var(--text-color)'
          }}
          disabled={!socket || !socket.connected}
        />
        <button
          type="submit"
          className="btn"
          style={{ 
            width: 'auto', 
            padding: '0.75rem 1.5rem',
            margin: 0
          }}
          disabled={!socket || !socket.connected || !newMessage.trim()}
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default Chat;

