import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import '../../../styles/auth/AuthCommon.css';

export default function LoginPage({ onForgot }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    
    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || "Invalid email or password");
    }
  }

  return (
    <div className="welcome-box">
      <div className="card auth-card">
        <div className="auth-header">
          <div className="title">Welcome back!</div>
          <div className="subtitle">Please enter your username and password to go</div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="email"
              placeholder="Enter your Email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <input
              type="password"
              placeholder="Enter your Password here"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ color: 'red', fontSize: '14px', textAlign: 'center' }}>{error}</p>}

          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="form-check">
              <label className="radio-container">
                <input type="radio" name="option" />
                <span className="radio-checkmark"></span>
              </label>
              <label className="form-check-label small" htmlFor="rememberMe">
                Remember me
              </label>
            </div>

            <button type="button" className="forgetbtn" onClick={onForgot}>
              Forgot password?
            </button>
          </div>

          <div className="d-grid">
            <button className="btn-primary">
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}