import { useState } from 'react';
import {
  LockKeyhole,
  Mail,
  UserRound,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login, register } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegistering) {
        await register({ name, email, password });
      } else {
        await login({ email, password });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand-icon">
          <RefreshCw size={30} />
        </div>

        <h1>ReturnLoop</h1>
        <p className="auth-subtitle">SMART RETURNS PLATFORM</p>

        <div className="auth-heading">
          <h2>{isRegistering ? 'Create your account' : 'Welcome back!'}</h2>
          <p>
            {isRegistering
              ? 'Register as a ReturnLoop customer'
              : 'Sign in to continue to your account'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <label>
              Full Name
              <div className="auth-input">
                <UserRound size={18} />
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={event => setName(event.target.value)}
                  required
                />
              </div>
            </label>
          )}

          <label>
            Email Address
            <div className="auth-input">
              <Mail size={18} />
              <input
                type="email"
                autoComplete="off"
                placeholder="Enter your email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
            </div>
          </label>

          <label>
            Password
            <div className="auth-input">
              <LockKeyhole size={18} />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Enter your password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                minLength={6}
                required
              />
            </div>
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-button" type="submit" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : isRegistering
                ? 'Create Account'
                : 'Sign In'}
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="auth-switch">
          {isRegistering
            ? 'Already have an account?'
            : "Don't have a customer account?"}
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
          >
            {isRegistering ? 'Sign In' : 'Register'}
          </button>
        </p>

        <p className="auth-footer">
          © 2026 ReturnLoop. Smart Returns. Better Business.
        </p>
      </section>
    </main>
  );
}

export default Login;
