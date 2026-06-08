import { useState, useRef, useEffect } from 'react';

import '../../../styles/auth/VerifyCode.css';

export default function VerifyCode({ onNext, onResend, onBack, savedEmail }) {
  const [code, setCode] = useState(['', '', '', '', '']);
  const [error, setError] = useState(false);
  const [timer, setTimer] = useState(0);
  const refs = useRef([]);

  const isComplete = code.every(c => c !== '');

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  function handleResendClick() {
    if (timer === 0) {
      onResend();
      setTimer(30);
    }
  }

  function setDigit(i, val) {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...code];
    next[i] = val;
    setCode(next);
    if (val && refs.current[i + 1]) refs.current[i + 1].focus();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const enteredCode = code.join('');
    const correctCode = "12345";

    if (enteredCode !== correctCode) {
      setError(true);
      setTimeout(() => setError(false), 500);
    } else {
      onNext(enteredCode);
    }
  }

  function maskEmail(email) {
    if (!email) return '';
    const parts = email.split('@');
    if (parts.length < 2) return email;
    const local = parts[0];
    const domain = parts.slice(1).join('@');
    const visible = local.slice(0, 3);
    return `${visible}****@${domain}`;
  }

  const masked = maskEmail(savedEmail);

  return (
    <div className="welcome-box">
      <div className="card auth-card">
        <button className="back-btn" onClick={onBack} aria-label="back">
          <svg viewBox="0 0 26 26" className="icon">
            <path d="M12.7546 24.306C6.45142 24.306 1.32812 19.1565 1.32812 12.821C1.32812 6.48551 6.45142 1.33594 12.7546 1.33594C19.0577 1.33594 24.181 6.48551 24.181 12.821C24.181 19.1565 19.0577 24.306 12.7546 24.306ZM12.7546 2.9385C7.33365 2.9385 2.92251 7.37226 2.92251 12.821C2.92251 18.2697 7.33365 22.7035 12.7546 22.7035C18.1755 22.7035 22.5866 18.2697 22.5866 12.821C22.5866 7.37226 18.1755 2.9385 12.7546 2.9385Z" />
            <path d="M14.0935 17.3926C13.8916 17.3926 13.6896 17.3178 13.5302 17.1576L9.77806 13.3862C9.46981 13.0764 9.46981 12.5636 9.77806 12.2537L13.5302 8.48237C13.8384 8.17254 14.3486 8.17254 14.6569 8.48237C14.9651 8.7922 14.9651 9.30502 14.6569 9.61485L11.4681 12.82L14.6569 16.0251C14.9651 16.3349 14.9651 16.8478 14.6569 17.1576C14.5081 17.3178 14.3061 17.3926 14.0935 17.3926Z" />
          </svg>
        </button>

        <div className="auth-header">
          <div className="title">Verify your email address</div>
          <div className="subtitle">We have sent a verification code to {masked}, please check your inbox and input the code below</div>
        </div>

        <form autoComplete="off" onSubmit={handleSubmit}>
          <div className="otp-row">
            {code.map((d, i) => (
              <div key={i} className={`otp-box ${error ? 'error' : ''} ${d ? 'has-value' : ''}`}>
                <input
                  ref={el => refs.current[i] = el}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name={`otp-${i}`}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={1}
                  value={d}
                  onChange={e => {
                    const onlyNum = e.target.value.replace(/[^0-9]/g, '')
                    setDigit(i, onlyNum)
                  }}
                />
              </div>
            ))}
          </div>

          <div className="resend-row">
            <div className="resend-label">Didn't receive code?</div>
            <div
              className={`resend-link ${timer > 0 ? 'disabled' : ''}`}
              onClick={handleResendClick}
            >
              {timer > 0 ? `Resend in ${timer}s` : 'Resend'}
            </div>
          </div>

          <div className="d-grid">
            <button className="btn btn-primary" type="submit" disabled={!isComplete}>
              Next
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
