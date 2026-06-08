import React, { useState, useMemo } from 'react';
import { Clock, CalendarDays, Users, MapPin } from 'lucide-react';
import { useJobApplications } from '../../../context/JobApplicationsContext.jsx';
import '../../../styles/auth/JobPortal.css';

const CATEGORIES = ['All','Engineering','Product','Design','Marketing','Content','Data','Human Resources'];

const JOBS_DATA = [
  { id:1, title:'Senior Frontend Developer', category:'Engineering', type:'Full-time', experience:'5+ years', ageRange:'25-45',
    description:'Build beautiful and responsive web applications using React and modern technologies.',
    fullDescription:'We are seeking a talented Senior Frontend Developer to join our engineering team and help build the next generation of our web applications.',
    responsibilities:['Develop and maintain responsive web applications using React','Collaborate with UX/UI designers to implement pixel-perfect designs','Write clean, maintainable, and well-documented code','Participate in code reviews and mentor junior developers','Optimize application performance and ensure cross-browser compatibility'],
    requirements:['Strong proficiency in React, JavaScript/TypeScript','Experience with state management libraries (Redux, Context API)','Familiarity with version control systems (Git)','Excellent problem-solving and communication skills','Bachelor\'s degree in Computer Science or related field']},
  { id:2, title:'Product Manager', category:'Product', type:'Full-time', experience:'3-7 years', ageRange:'25-40',
    description:'Lead product strategy and execution for innovative digital products.',
    fullDescription:'We are looking for a Product Manager to drive the vision, strategy, and execution of our digital products.',
    responsibilities:['Define product vision and strategy aligned with business goals','Gather and prioritize product requirements from stakeholders','Work closely with engineering and design teams','Analyze market trends and competitive landscape','Track product metrics and iterate based on data'],
    requirements:['3-7 years of product management experience','Strong analytical and problem-solving skills','Excellent communication and leadership abilities','Experience with agile methodologies','Bachelor\'s degree in Business or related field']},
  { id:3, title:'UX/UI Designer', category:'Design', type:'Full-time', experience:'2-5 years', ageRange:'23-38',
    description:'Create intuitive and visually stunning user interfaces for web and mobile applications.',
    fullDescription:'We are seeking a UX/UI Designer to create beautiful and functional user experiences across our product suite.',
    responsibilities:['Design user interfaces for web and mobile applications','Conduct user research and usability testing','Create wireframes, prototypes, and high-fidelity mockups','Collaborate with developers to ensure design implementation','Maintain and evolve the design system'],
    requirements:['Proficiency in Figma, Sketch, or Adobe XD','Strong portfolio demonstrating UI/UX skills','Understanding of user-centered design principles','Experience with design systems','Bachelor\'s degree in Design or related field']},
  { id:4, title:'Marketing Specialist', category:'Marketing', type:'Full-time', experience:'2-4 years', ageRange:'23-35',
    description:'Drive marketing campaigns and grow brand awareness across digital channels.',
    fullDescription:'We are looking for a Marketing Specialist to plan and execute marketing campaigns that drive growth.',
    responsibilities:['Plan and execute digital marketing campaigns','Manage social media channels and content calendar','Analyze campaign performance and ROI','Collaborate with design team on marketing materials','Identify new marketing opportunities and channels'],
    requirements:['2-4 years of digital marketing experience','Experience with marketing analytics tools','Strong copywriting and communication skills','Knowledge of SEO and SEM best practices','Bachelor\'s degree in Marketing or related field']},
  { id:5, title:'Backend Developer', category:'Engineering', type:'Full-time', experience:'4-8 years', ageRange:'25-45',
    description:'Build scalable and robust server-side applications and APIs.',
    fullDescription:'We are seeking a Backend Developer to build and maintain scalable server-side applications.',
    responsibilities:['Design and implement RESTful APIs','Build scalable microservices architecture','Optimize database queries and performance','Implement security best practices','Write unit and integration tests'],
    requirements:['Strong proficiency in Node.js or Python','Experience with SQL and NoSQL databases','Knowledge of cloud services (AWS, GCP, Azure)','Understanding of CI/CD pipelines','Bachelor\'s degree in Computer Science or related field']},
  { id:6, title:'Content Writer', category:'Content', type:'Part-time', experience:'1-3 years', ageRange:'22-35',
    description:'Create engaging content that resonates with our audience and drives engagement.',
    fullDescription:'We are looking for a Content Writer to create compelling content across various channels.',
    responsibilities:['Write blog posts, articles, and marketing copy','Research industry topics and trends','Optimize content for SEO','Collaborate with marketing and design teams','Maintain consistent brand voice across all content'],
    requirements:['1-3 years of content writing experience','Excellent writing and editing skills','Knowledge of SEO best practices','Experience with content management systems','Bachelor\'s degree in English, Journalism, or related field']},
  { id:7, title:'Data Analyst', category:'Data', type:'Full-time', experience:'2-5 years', ageRange:'24-40',
    description:'Transform data into actionable insights that drive business decisions.',
    fullDescription:'We are seeking a Data Analyst to help us make data-driven decisions across the organization.',
    responsibilities:['Analyze large datasets to identify trends and patterns','Create dashboards and reports for stakeholders','Develop and maintain data pipelines','Collaborate with teams to define KPIs','Present findings to leadership'],
    requirements:['Proficiency in SQL and Python/R','Experience with BI tools (Tableau, Power BI)','Strong statistical analysis skills','Excellent communication skills','Bachelor\'s degree in Statistics, Mathematics, or related field']},
  { id:8, title:'HR Manager', category:'Human Resources', type:'Full-time', experience:'5+ years', ageRange:'28-45',
    description:'Lead HR operations and create a positive workplace culture for all employees.',
    fullDescription:'We are looking for an HR Manager to oversee all aspects of human resources and foster a positive work environment.',
    responsibilities:['Manage recruitment and onboarding processes','Develop and implement HR policies','Handle employee relations and conflict resolution','Oversee performance management programs','Ensure compliance with labor laws'],
    requirements:['5+ years of HR management experience','Strong knowledge of employment law','Excellent interpersonal and leadership skills','Experience with HRIS systems','Bachelor\'s degree in Human Resources or related field']},
];

export default function JobPortalPage({ onBack }) {
  const { submitApplication } = useJobApplications();
  const [view, setView] = useState('listing');
  const [selectedJob, setSelectedJob] = useState(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [formData, setFormData] = useState({ fullName:'', email:'', phone:'', info:'' });
  const [formErrors, setFormErrors] = useState({});
  const [cvFile, setCvFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [hideApply, setHideApply] = useState(false);

  const filteredJobs = useMemo(() => {
    return JOBS_DATA.filter(job => {
      const matchesCat = activeCategory === 'All' || job.category === activeCategory;
      const matchesSearch = !search || job.title.toLowerCase().includes(search.toLowerCase()) || job.category.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [search, activeCategory]);

  const openDetails = (job) => { setSelectedJob(job); setHideApply(false); setView('details'); };
  const openForm = () => { setFormData({ fullName:'', email:'', phone:'', info:'' }); setCvFile(null); setFormErrors({}); setSubmitted(false); setView('form'); };
  const backToListing = () => { setView('listing'); setSelectedJob(null); };
  const backToDetails = () => setView('details');

  const handleSubmit = () => {
    const errors = {};
    if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    if (!cvFile) errors.cv = 'CV is required';
    setFormErrors(errors);
    if (Object.keys(errors).length === 0) {
      submitApplication(selectedJob.title, selectedJob.category, formData, cvFile ? cvFile.name : null);
      setSubmitted(true);
    }
  };

  // ─── LISTING VIEW ───
  if (view === 'listing') {
    return (
      <div className="jp">
        <header className="jp__header">
          <div className="jp__header-inner">
            <div className="jp__header-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 2V5M16 2V5" stroke="#fff" strokeWidth="2" strokeLinecap="round"/><path d="M3 8.5C3 5.67 3 4.25 3.88 3.38C4.75 2.5 6.17 2.5 9 2.5H15C17.83 2.5 19.25 2.5 20.12 3.38C21 4.25 21 5.67 21 8.5V16C21 18.83 21 20.25 20.12 21.12C19.25 22 17.83 22 15 22H9C6.17 22 4.75 22 3.88 21.12C3 20.25 3 18.83 3 16V8.5Z" stroke="#fff" strokeWidth="2"/></svg>
            </div>
            <div>
              <h1 className="jp__title">Job Portal</h1>
              <p className="jp__subtitle">Find your next career opportunity</p>
            </div>
          </div>
          <button className="jp__back-home" onClick={onBack}>← Back to Home</button>
        </header>

        <main className="jp__body">
          <div className="jp__filters-card">
            <div className="jp__search-group">
              <label className="jp__label">Search Jobs</label>
              <div className="jp__search-wrap">
                <svg className="jp__search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#90A1B9" strokeWidth="2"/><path d="M20 20L17 17" stroke="#90A1B9" strokeWidth="2" strokeLinecap="round"/></svg>
                <input id="search-jobs" className="jp__search" type="text" placeholder="Search by job title or keywords..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="jp__cat-group">
              <label className="jp__label">Filter by Category</label>
              <div className="jp__cat-row">
                {CATEGORIES.map(c => (
                  <button key={c} className={`jp__cat-btn ${activeCategory === c ? 'jp__cat-btn--active' : ''}`} onClick={() => setActiveCategory(c)}>{c}</button>
                ))}
              </div>
            </div>
          </div>

          <p className="jp__count">{filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} found</p>

          <div className="jp__grid">
            {filteredJobs.map(job => (
              <div key={job.id} className="jp__card">
                <span className="jp__badge">{job.category}</span>
                <h3 className="jp__card-title">{job.title}</h3>
                <p className="jp__card-desc">{job.description}</p>
                <div className="jp__card-meta">
                  <span>{job.type}</span><span>{job.experience}</span>
                </div>
                <button className="jp__card-btn" onClick={() => openDetails(job)}>View Details</button>
              </div>
            ))}
            {filteredJobs.length === 0 && <p className="jp__empty">No jobs found for this filter.</p>}
          </div>
        </main>
      </div>
    );
  }

  // ─── DETAILS VIEW ───
  if (view === 'details' && selectedJob) {
    const job = selectedJob;
    return (
      <div className="jp jp--detail">
        <header className="jp__detail-header">
          <div className="jp__detail-header-inner">
            <button className="jp__back-link" onClick={backToListing}>← Back to jobs</button>
            <div className="jp__detail-title-row">
              <div className="jp__header-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M8 2V5M16 2V5" stroke="#fff" strokeWidth="2.33" strokeLinecap="round"/><path d="M3 8.5C3 5.67 3 4.25 3.88 3.38C4.75 2.5 6.17 2.5 9 2.5H15C17.83 2.5 19.25 2.5 20.12 3.38C21 4.25 21 5.67 21 8.5V16C21 18.83 21 20.25 20.12 21.12C19.25 22 17.83 22 15 22H9C6.17 22 4.75 22 3.88 21.12C3 20.25 3 18.83 3 16V8.5Z" stroke="#fff" strokeWidth="2.33"/></svg>
              </div>
              <div>
                <h1 className="jp__detail-title">{job.title}</h1>
                <span className="jp__badge jp__badge--lg">{job.category}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="jp__detail-body">
          <div className="jp__detail-card">
            <div className="jp__detail-stats">
              {[
                { label:'Job Type',   value:job.type,       icon:<Clock size={20} color="#155DFC" /> },
                { label:'Experience', value:job.experience, icon:<CalendarDays size={20} color="#155DFC" /> },
                { label:'Age Range',  value:job.ageRange,   icon:<Users size={20} color="#155DFC" /> },
                { label:'Category',   value:job.category,   icon:<MapPin size={20} color="#155DFC" /> },
              ].map(s => (
                <div key={s.label} className="jp__stat">
                  <div className="jp__stat-icon" style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {s.icon}
                  </div>
                  <div>
                    <p className="jp__stat-label">{s.label}</p>
                    <p className="jp__stat-value">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="jp__detail-section">
              <h2>Job Description</h2>
              <p>{job.fullDescription}</p>
            </div>
            <div className="jp__detail-section jp__detail-section--alt">
              <h2>Responsibilities</h2>
              <ul className="jp__bullet-list">{job.responsibilities.map((r,i) => <li key={i}><span className="jp__bullet"></span>{r}</li>)}</ul>
            </div>
            <div className="jp__detail-section">
              <h2>Requirements</h2>
              <ul className="jp__bullet-list">{job.requirements.map((r,i) => <li key={i}><span className="jp__bullet"></span>{r}</li>)}</ul>
            </div>
            {!hideApply && (
              <div className="jp__detail-apply-row">
                <button className="jp__apply-btn" onClick={openForm}>Apply Now</button>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ─── FORM VIEW ───
  if (view === 'form' && selectedJob) {

    return (
      <div className="jp jp--form">
        {submitted && (
          <div className="jp__modal-overlay" onClick={() => { setSubmitted(false); setView('confirmation'); }}>
            <div className="jp__modal" onClick={e => e.stopPropagation()}>
              <div className="jp__modal-icon">
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                  <circle cx="22" cy="22" r="18" stroke="#fff" strokeWidth="3.67" fill="none"/>
                  <path d="M14 22.5l5.5 5.5L30 17" stroke="#fff" strokeWidth="3.67" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                </svg>
              </div>
              <h2 className="jp__modal-title">Success!</h2>
              <p className="jp__modal-msg">Your application has been submitted successfully</p>
              <button className="jp__modal-done-btn" onClick={() => { setSubmitted(false); setView('confirmation'); }}>Done</button>
            </div>
          </div>
        )}
        <header className="jp__form-header">
          <div className="jp__form-header-inner">
            <button className="jp__back-link" onClick={backToDetails}>← Back to job details</button>
            <h1>Apply for {selectedJob.title}</h1>
            <p className="jp__form-sub">Please fill out the form below to submit your application</p>
          </div>
        </header>
        <main className="jp__form-body">
          <div className="jp__form-card">
            {['fullName','email','phone'].map(field => {
              const labels = { fullName:'Full Name', email:'Email', phone:'Phone Number' };
              const placeholders = { fullName:'Enter your full name', email:'your.email@example.com', phone:'+1 (555) 123-4567' };
              return (
                <div key={field} className="jp__field">
                  <label className="jp__label">{labels[field]} <span className="jp__req">*</span></label>
                  <input className={`jp__input ${formErrors[field] ? 'jp__input--error' : ''}`} type={field === 'email' ? 'email' : 'text'} placeholder={placeholders[field]} value={formData[field]} onChange={e => setFormData({...formData, [field]: e.target.value})} />
                  {formErrors[field] && <p className="jp__error-msg">⚠ {formErrors[field]}</p>}
                </div>
              );
            })}
            <div className="jp__field">
              <label className="jp__label">Additional Information</label>
              <textarea className="jp__textarea" placeholder="Tell us why you're a great fit for this role..." value={formData.info} onChange={e => setFormData({...formData, info: e.target.value})} />
            </div>
            <div className="jp__field">
              <label className="jp__label">Upload CV <span className="jp__req">*</span></label>
              <label className={`jp__upload ${formErrors.cv ? 'jp__upload--error' : ''} ${cvFile ? 'jp__upload--done' : ''}`}>
                <input type="file" accept=".pdf" hidden onChange={e => { if(e.target.files[0]) setCvFile(e.target.files[0]); }} />
                {cvFile ? (
                  <div className="jp__upload-done">
                    <div className="jp__upload-check">✓</div>
                    <div><p className="jp__upload-name">{cvFile.name}</p><p className="jp__upload-size">{(cvFile.size/1024/1024).toFixed(2)} MB</p></div>
                  </div>
                ) : (
                  <div className="jp__upload-empty">
                    <div className="jp__upload-icon">↑</div>
                    <p>Click to upload your CV</p>
                    <p className="jp__upload-hint">PDF only, max 10MB</p>
                  </div>
                )}
              </label>
              {formErrors.cv && <p className="jp__error-msg">⚠ {formErrors.cv}</p>}
            </div>
            <div className="jp__info-banner">
              <strong>Important:</strong> CV must be in English and readable (text-based, not scanned).
            </div>
            <div className="jp__form-actions">
              <button className="jp__cancel-btn" onClick={backToDetails}>Cancel</button>
              <button className="jp__submit-btn" onClick={handleSubmit}>Submit Application</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ─── CONFIRMATION VIEW ───
  if (view === 'confirmation' && selectedJob) {
    return (
      <div className="jp jp--confirm">
        <header className="jp__confirm-sticky-header">
          <div className="jp__confirm-sticky-inner">
            <button className="jp__back-link" onClick={backToListing}>← Back to jobs</button>
            <div className="jp__confirm-header-row">
              <div className="jp__confirm-header-icon">
                <svg width="32" height="32" viewBox="0 0 44 44" fill="none">
                  <circle cx="22" cy="22" r="18" stroke="#fff" strokeWidth="2.67" fill="none"/>
                  <path d="M14 22.5l5.5 5.5L30 17" stroke="#fff" strokeWidth="2.67" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                </svg>
              </div>
              <div>
                <h1 className="jp__confirm-title">Application Submitted</h1>
                <p className="jp__confirm-subtitle">Your application details</p>
              </div>
            </div>
          </div>
        </header>

        <main className="jp__confirm-body">
          {/* Success Banner */}
          <div className="jp__confirm-banner">
            <div className="jp__confirm-banner-icon">
              <svg width="24" height="24" viewBox="0 0 44 44" fill="none">
                <circle cx="22" cy="22" r="18" stroke="#fff" strokeWidth="3" fill="none"/>
                <path d="M14 22.5l5.5 5.5L30 17" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
            </div>
            <div>
              <p className="jp__confirm-banner-title">Application successfully submitted!</p>
              <p className="jp__confirm-banner-sub">We'll review your application and get back to you soon.</p>
            </div>
          </div>

          {/* What happens next */}
          <div className="jp__confirm-next-card">
            <h3 className="jp__confirm-card-title">What happens next?</h3>
            <ul className="jp__confirm-steps">
              <li>Our recruitment team will review your application</li>
              <li>You'll receive an email confirmation shortly</li>
              <li>If selected, we'll contact you within 5-7 business days</li>
              <li>Keep an eye on your email and phone for updates</li>
            </ul>
          </div>

          {/* Applied Position + Info */}
          <div className="jp__confirm-main-card">
            <div className="jp__confirm-position-section">
              <div className="jp__confirm-position-label">
                <div className="jp__confirm-position-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M3 21V7a2 2 0 012-2h6v16" stroke="#155DFC" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 21V3a2 2 0 012-2h6a2 2 0 012 2v18" stroke="#155DFC" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M13 7h2M13 11h2M13 15h2" stroke="#155DFC" strokeWidth="1.67" strokeLinecap="round"/>
                  </svg>
                </div>
                <span>Applied Position</span>
              </div>
              <h2 className="jp__confirm-job-title">{selectedJob.title}</h2>
            </div>

            <div className="jp__confirm-info-section">
              <h3 className="jp__confirm-info-heading">Your Information</h3>
              <div className="jp__confirm-info-list">
                <div className="jp__confirm-info-item">
                  <div className="jp__confirm-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="8" r="4" stroke="#45556C" strokeWidth="1.67"/>
                      <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="#45556C" strokeWidth="1.67" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="jp__confirm-info-label">Full Name</p>
                    <p className="jp__confirm-info-value">{formData.fullName}</p>
                  </div>
                </div>
                <div className="jp__confirm-info-item">
                  <div className="jp__confirm-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="5" width="18" height="14" rx="2" stroke="#45556C" strokeWidth="1.67"/>
                      <path d="M3 7l9 5 9-5" stroke="#45556C" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="jp__confirm-info-label">Email</p>
                    <p className="jp__confirm-info-value">{formData.email}</p>
                  </div>
                </div>
                <div className="jp__confirm-info-item">
                  <div className="jp__confirm-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.86 19.86 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.86 19.86 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" stroke="#45556C" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className="jp__confirm-info-label">Phone Number</p>
                    <p className="jp__confirm-info-value">{formData.phone}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Uploaded CV */}
          {cvFile && (
            <div className="jp__confirm-cv-card">
              <h3 className="jp__confirm-cv-heading">Uploaded CV</h3>
              <div className="jp__confirm-cv">
                <div className="jp__confirm-cv-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="#fff" strokeWidth="2.33" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#fff" strokeWidth="2.33" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div>
                  <p className="jp__confirm-cv-name">{cvFile.name}</p>
                  <p className="jp__confirm-cv-type">PDF Document</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="jp__confirm-actions">
            <button className="jp__confirm-browse-btn" onClick={backToListing}>Browse More Jobs</button>
            <button className="jp__confirm-details-btn" onClick={() => { setHideApply(true); setView('details'); }}>View Job Details</button>
          </div>
        </main>
      </div>
    );
  }

  return null;
}