import React from 'react';
import '../../../styles/auth/HomePage.css';

function HomePage({ onLogin, onJobApplication }) {
  return (
    <div className="homepage">
      {/* Logo */}
      <div className="homepage__logo-wrapper">
        <img
          src="/src/assets/images/naqra-logo.png"
          alt="Naqra - Intelligent ERP"
          className="homepage__logo"
          id="home-logo"
        />
        <p className="homepage__tagline">Intelligent Enterprise Resource Planning</p>
      </div>

      {/* Buttons side by side */}
      <div className="homepage__actions">
        <button
          id="btn-job-application"
          className="homepage__btn homepage__btn--job"
          onClick={onJobApplication}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M20 6H16V4C16 2.89 15.11 2 14 2H10C8.89 2 8 2.89 8 4V6H4C2.89 6 2 6.89 2 8V19C2 20.11 2.89 21 4 21H20C21.11 21 22 20.11 22 19V8C22 6.89 21.11 6 20 6ZM10 4H14V6H10V4ZM20 19H4V8H20V19Z" fill="currentColor"/>
            <path d="M13 10H11V13H8V15H11V18H13V15H16V13H13V10Z" fill="currentColor"/>
          </svg>
          <span>Job Application</span>
        </button>

        <button
          id="btn-login"
          className="homepage__btn homepage__btn--login"
          onClick={onLogin}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M11 7L9.6 8.4L12.2 11H2V13H12.2L9.6 15.6L11 17L16 12L11 7Z" fill="currentColor"/>
            <path d="M20 19H12V21H20C21.1 21 22 20.1 22 19V5C22 3.9 21.1 3 20 3H12V5H20V19Z" fill="currentColor"/>
          </svg>
          <span>Login</span>
        </button>
      </div>
    </div>
  );
}

export default HomePage;
