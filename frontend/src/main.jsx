import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { JobApplicationsProvider } from './context/JobApplicationsContext.jsx'
import './styles/variables.css'
import './styles/design-system.css'
import './styles/global.css'


const root = createRoot(document.getElementById('root'))
root.render(
  <AuthProvider>
    <JobApplicationsProvider>
      <App />
    </JobApplicationsProvider>
  </AuthProvider>
)
