import { useState } from 'react';
import '../../../styles/auth/AuthCommon.css'

export default function ResetPassword({ onNext, onBack }) {
  const [email, setEmail] = useState('')
  return (
    <div className="welcome-box">
      <div className="card auth-card">
        <button className="back-btn" onClick={onBack} aria-label="back">
          <svg viewBox="0 0 26 26" className="icon">
            <path d="M12.7546 24.306C6.45142 24.306 1.32812 19.1565 1.32812 12.821C1.32812 6.48551 6.45142 1.33594 12.7546 1.33594C19.0577 1.33594 24.181 6.48551 24.181 12.821C24.181 19.1565 19.0577 24.306 12.7546 24.306ZM12.7546 2.9385C7.33365 2.9385 2.92251 7.37226 2.92251 12.821C2.92251 18.2697 7.33365 22.7035 12.7546 22.7035C18.1755 22.7035 22.5866 18.2697 22.5866 12.821C22.5866 7.37226 18.1755 2.9385 12.7546 2.9385Z" />
            <path d="M14.0935 17.3926C13.8916 17.3926 13.6896 17.3178 13.5302 17.1576L9.77806 13.3862C9.46981 13.0764 9.46981 12.5636 9.77806 12.2537L13.5302 8.48237C13.8384 8.17254 14.3486 8.17254 14.6569 8.48237C14.9651 8.7922 14.9651 9.30502 14.6569 9.61485L11.4681 12.82L14.6569 16.0251C14.9651 16.3349 14.9651 16.8478 14.6569 17.1576C14.5081 17.3178 14.3061 17.3926 14.0935 17.3926Z" />
          </svg>
        </button>

        <div className="auth-header reset">
          <div className="title">Reset Password</div>
          <div className="subtitle">Recover your account password</div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onNext(email) }}>
          <div className="mb-3">
            <input type="email" placeholder="Enter your Email here" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="d-grid">
            <button className="btn-primary reset-button" type="submit" disabled={!email}>Next</button>
          </div>
        </form>
      </div>
    </div>
  )
}
