import { createContext, useContext, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const AuthContext = createContext(null);
const API_URL = 'http://localhost:5000/api/auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('returnLoopToken');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
        } else {
          localStorage.removeItem('returnLoopToken');
        }
      } catch {
        localStorage.removeItem('returnLoopToken');
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  const authenticate = async (endpoint, details) => {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(details),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Authentication failed');
    }

    localStorage.setItem('returnLoopToken', data.token);
    setUser(data.user);

    setNotification(
      endpoint === 'login'
        ? 'Login successful!'
        : 'Account created successfully!'
    );

    return data;
  };

  const login = details => authenticate('login', details);

  const register = details => authenticate('register', details);

  const logout = () => {
    localStorage.removeItem('returnLoopToken');
    setUser(null);
    setNotification('Logged out successfully!');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}

      {notification && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '15px 22px',
            background: '#ffffff',
            color: '#172033',
            border: '1px solid #d1fae5',
            borderLeft: '4px solid #10b981',
            borderRadius: '12px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={21} color="#10b981" />
          {notification}
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
