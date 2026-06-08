import React, { useState } from 'react'
import './styles/global.css'
import { useAuth } from './context/AuthContext.jsx'
import LeftPanel from './shared/components/LeftPanel.jsx';
import HomePage from './modules/auth/pages/HomePage.jsx';
import JobPortalPage from './modules/auth/pages/JobPortalPage.jsx';
import LoginPage from './modules/auth/pages/LoginPage.jsx';
import ResetPassword from './modules/auth/pages/ResetPassword.jsx';
import VerifyCode from './modules/auth/pages/VerifyCode.jsx';
import CreatePassword from './modules/auth/pages/CreatePassword.jsx';
import ManagerPage from './modules/manager/pages/ManagerPage.jsx'
import HRDashboard from './modules/hr/pages/HRDashboard.jsx';
import AccountantPage from './modules/accountant/pages/AccountantPage.jsx';
import WarehouseDashboard from './modules/warehouse/pages/WarehouseDashboard.jsx';
import { ROLES } from './constants/roles.js';

//email: manager@naqrah.com
//password: password123

export default function App() {
  const { user, logout } = useAuth()
  const [step, setStep] = useState('home')
  const [savedEmail, setSavedEmail] = useState('')

  if (user && user.role === "Manager") {
    return <ManagerPage logout={logout} ></ManagerPage>
  }

  if (user && user.role === "HR") {
    return <HRDashboard logout={logout} />
  }

  if (user && user.role === "Accountant") {
    return <AccountantPage logout={logout} />
  }

  if (user && user.role === "Warehouse") {
    return <WarehouseDashboard logout={logout} />
  }

  // Home page – shown before sign-in
  if (step === 'home') {
    return (
      <HomePage
        onLogin={() => setStep('login')}
        onJobApplication={() => setStep('jobs')}
      />
    );
  }

  // Job Portal
  if (step === 'jobs') {
    return <JobPortalPage onBack={() => setStep('home')} />;
  }

  return (
    <div className="container-fluid min-vh-100 d-flex p-0">
      <div className="row g-0 w-100">

        <div className="col-md-6 left-panel d-none d-md-flex">
          <LeftPanel />
        </div>

        <div className="col-md-6 auth-column d-flex align-items-center justify-content-center">

          {step === 'login' && (
            <LoginPage onForgot={() => setStep('reset')} />
          )}

          {step === 'reset' && (
            <ResetPassword
              onNext={(email) => {
                setSavedEmail(email)
                setStep('verify')
              }}
              onBack={() => setStep('login')}
            />
          )}

          {step === 'verify' && (
            <VerifyCode
              savedEmail={savedEmail}
              onNext={() => setStep('create')}
              onResend={() => alert('Resent (demo)')}
              onBack={() => setStep('reset')}
            />
          )}

          {step === 'create' && (
            <CreatePassword
              onConfirm={() => setStep('login')}
              onBack={() => setStep('verify')}
            />
          )}


        </div>

      </div>
    </div>
  )
}
