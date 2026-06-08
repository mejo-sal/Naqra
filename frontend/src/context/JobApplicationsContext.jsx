import React, { createContext, useContext, useState } from 'react';

const JobApplicationsContext = createContext(null);

export function JobApplicationsProvider({ children }) {
  const [applications, setApplications] = useState([
    {
      id: 'mock-1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 019-2834',
      info: 'Experienced Software Engineer with a passion for web technologies.',
      cvFileName: 'john_smith_cv.pdf',
      position: 'Senior Frontend Developer',
      category: 'Engineering',
      experience: '8 years',
      appliedDate: 'Oct 5, 2025',
      status: 'pending',
      match: '92%',
      skills: ['React', 'Node.js', 'AWS', 'Python']
    },
    {
      id: 'mock-2',
      name: 'Emma Wilson',
      email: 'emma.wilson@email.com',
      phone: '+1 (555) 029-3847',
      info: 'Product Manager who loves building premium experiences.',
      cvFileName: 'emma_wilson_cv.pdf',
      position: 'Product Manager',
      category: 'Product',
      experience: '6 years',
      appliedDate: 'Oct 3, 2025',
      status: 'under-review',
      match: '88%',
      skills: ['B2B Sales', 'CRM', 'Leadership', 'Negotiation']
    },
    {
      id: 'mock-3',
      name: 'Michael Brown',
      email: 'michael.brown@email.com',
      phone: '+1 (555) 039-4958',
      info: 'Enthusiastic Content Writer and SEO expert.',
      cvFileName: 'michael_brown_cv.pdf',
      position: 'Content Writer',
      category: 'Content',
      experience: '4 years',
      appliedDate: 'Oct 7, 2025',
      status: 'pending',
      match: '85%',
      skills: ['SEO', 'Content Marketing', 'Analytics', 'Social Media']
    },
    {
      id: 'mock-4',
      name: 'Sarah Davis',
      email: 'sarah.davis@email.com',
      phone: '+1 (555) 049-5069',
      info: 'UX/UI designer obsessed with pixel perfection.',
      cvFileName: 'sarah_davis_cv.pdf',
      position: 'UX/UI Designer',
      category: 'Design',
      experience: '5 years',
      appliedDate: 'Sep 28, 2025',
      status: 'shortlisted',
      match: '95%',
      skills: ['UI/UX', 'Figma', 'User Research', 'Prototyping']
    }
  ]);

  const submitApplication = (jobTitle, jobCategory, formData, cvFileName) => {
    const newApp = {
      id: Date.now(),
      name: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      info: formData.info,
      cvFileName: cvFileName || 'cv.pdf',
      position: jobTitle,
      category: jobCategory,
      experience: 'N/A',
      appliedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'pending',
      match: `${Math.floor(Math.random() * 20) + 75}%`,
      skills: [],
    };
    setApplications(prev => [...prev, newApp]);
    return newApp;
  };

  const updateApplicationStatus = (id, newStatus) => {
    setApplications(prev =>
      prev.map(app => app.id === id ? { ...app, status: newStatus } : app)
    );
  };

  const getApplicants = () => applications;

  const getInterviews = () => applications.filter(app => app.status === 'interview');

  return (
    <JobApplicationsContext.Provider value={{
      applications,
      submitApplication,
      updateApplicationStatus,
      getApplicants,
      getInterviews,
    }}>
      {children}
    </JobApplicationsContext.Provider>
  );
}

export const useJobApplications = () => {
  const ctx = useContext(JobApplicationsContext);
  if (!ctx) throw new Error('useJobApplications must be used inside <JobApplicationsProvider>');
  return ctx;
};
