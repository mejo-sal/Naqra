import React, { useState, useRef, useCallback } from 'react';
import { Plus, Briefcase, Users, Calendar, CheckCircle, Eye, Edit, Trash2, MapPin, DollarSign, Clock, XCircle, Sparkles, UserSearch, Settings, Target, ChevronDown } from 'lucide-react';
import { useJobApplications } from '../../../context/JobApplicationsContext.jsx';
import './Recruitment.css';

const RECRUITMENT_STATS = [
  { label: 'Open Positions', value: 3, icon: Briefcase, color: '#155DFC', bg: '#EFF6FF' },
  { label: 'Total Applicants', value: 5, icon: Users, color: '#10B981', bg: '#F0FDF4' },
  { label: 'Interviews', value: 2, icon: Calendar, color: '#F54900', bg: '#FFF7ED' },
  { label: 'Offers Extended', value: 1, icon: CheckCircle, color: '#9810FA', bg: '#F5F3FF' },
];

const JOB_POSTINGS = [
  {
    id: 1,
    title: 'Senior Full Stack Developer',
    status: 'Open',
    department: 'IT',
    type: 'Full-time',
    location: 'New York, NY',
    salary: '$120,000 - $150,000',
    applicants: 45,
    postedDate: '2024-06-10',
  },
  {
    id: 2,
    title: 'Marketing Coordinator',
    status: 'Open',
    department: 'Marketing',
    type: 'Full-time',
    location: 'Remote',
    salary: '$55,000 - $70,000',
    applicants: 23,
    postedDate: '2024-06-15',
  },
  {
    id: 3,
    title: 'Senior Accountant',
    status: 'Interview',
    department: 'Finance',
    type: 'Full-time',
    location: 'Chicago, IL',
    salary: '$75,000 - $95,000',
    applicants: 67,
    postedDate: '2024-05-28',
  },
  {
    id: 4,
    title: 'Customer Support Specialist',
    status: 'Open',
    department: 'Support',
    type: 'Full-time',
    location: 'Austin, TX',
    salary: '$40,000 - $50,000',
    applicants: 89,
    postedDate: '2024-06-18',
  },
];

export default function Recruitment() {
  const { applications, updateApplicationStatus } = useJobApplications();
  const [activeTab, setActiveTab] = useState('job-postings');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [jobPostings, setJobPostings] = useState(JOB_POSTINGS);
  const transitionTimeout = useRef(null);
  const [applicants, setApplicants] = useState([
    {
      id: 1,
      name: 'John Smith',
      email: 'john.smith@email.com',
      status: 'shortlisted',
      position: 'Sales Manager',
      experience: '8 years',
      appliedDate: 'Oct 5, 2025',
      match: '92%',
      skills: ['React', 'Node.js', 'AWS', 'Python']
    },
    {
      id: 2,
      name: 'Emma Wilson',
      email: 'emma.wilson@email.com',
      status: 'under-review',
      position: 'Sales Manager',
      experience: '6 years',
      appliedDate: 'Oct 3, 2025',
      match: '88%',
      skills: ['B2B Sales', 'CRM', 'Leadership', 'Negotiation']
    },
    {
      id: 3,
      name: 'Michael Brown',
      email: 'michael.brown@email.com',
      status: 'pending',
      position: 'Sales Manager',
      experience: '4 years',
      appliedDate: 'Oct 7, 2025',
      match: '85%',
      skills: ['SEO', 'Content Marketing', 'Analytics', 'Social Media']
    },
    {
      id: 4,
      name: 'Sarah Davis',
      email: 'sarah.davis@email.com',
      status: 'shortlisted',
      position: 'UI/UX Designer',
      experience: '5 years',
      appliedDate: 'Sep 28, 2025',
      match: '95%',
      skills: ['UI/UX', 'Figma', 'User Research', 'Prototyping']
    }
  ]);

  const handleStartAnalysis = () => {
    setAnalysisComplete(true);
  };

  const handleToggleAnalysis = useCallback((newValue) => {
    if (transitionTimeout.current) clearTimeout(transitionTimeout.current);
    setIsTransitioning(true);
    transitionTimeout.current = setTimeout(() => {
      setShowAnalysis(newValue);
      setIsTransitioning(false);
    }, 300);
  }, []);

  const handleDeleteJob = (id) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      setJobPostings(jobPostings.filter(job => job.id !== id));
    }
  };

  const handleUpdateApplicantStatus = (id, newStatus) => {
    updateApplicationStatus(id, newStatus);
  };

  const handleViewDetails = (type, item) => {
    alert(`Viewing details for ${type}: ${item.name || item.title}`);
  };

  return (
    // Header
    <>
      <div className="recruitment-header">
        <div className="header-left">
          <h2 className="recruitment-title">Recruitment Management</h2>
          <p className="recruitment-subtitle">Manage job postings, applicants, and hiring process</p>
        </div>

        <div className="header-actions">
          {activeTab === 'job-postings' ? (
            <button key="post-job-btn" className="post-job-btn" style={{ transition: 'none' }}>
              <Plus size={18} />
              Post New Job
            </button>
          ) : activeTab === 'applicants' ? (
            <React.Fragment key="applicants-actions">
              <button
                className="smart-analysis-btn"
                onClick={() => handleToggleAnalysis(true)}
                style={{ transition: 'none' }}
                disabled={isTransitioning}
              >
                <Sparkles size={18} />
                Smart Analysis
              </button>
              {showAnalysis && (
                <button
                  className="browse-cv-btn"
                  onClick={() => handleToggleAnalysis(false)}
                  disabled={isTransitioning}
                >
                  <UserSearch size={18} />
                  Browse all cvs
                </button>
              )}
            </React.Fragment>
          ) : (
            <div key="empty-actions"></div>
          )}
        </div>
      </div>

      {/* Stats Cards & Tabs - hidden when Smart Analysis is open */}
      {!showAnalysis && (
        <>
          <div className={`recruitment-stats-grid ${isTransitioning ? 'exit-animation' : 'enter-animation'}`}>
            {RECRUITMENT_STATS.map((stat, i) => (
              <div key={i} className="recruitment-stat-card">
                <div className="stat-card-header">
                  <span className="stat-label">{stat.label}</span>
                  <div className="stat-icon-wrapper" style={{ background: stat.bg }}>
                    <stat.icon size={18} color={stat.color} />
                  </div>
                </div>
                <div className="stat-value">{stat.value}</div>
              </div>
            ))}
          </div>

          <div className={`recruitment-tabs ${isTransitioning ? 'exit-animation' : 'enter-animation'}`}>
            <button
              className={`rec-tab ${activeTab === 'job-postings' ? 'active' : ''}`}
              onClick={() => { setActiveTab('job-postings'); setShowAnalysis(false); }}
            >
              Job Postings
            </button>
            <button
              className={`rec-tab ${activeTab === 'applicants' ? 'active' : ''}`}
              onClick={() => { setActiveTab('applicants'); setShowAnalysis(false); }}
            >
              Applicants
            </button>
            <button
              className={`rec-tab ${activeTab === 'interviews' ? 'active' : ''}`}
              onClick={() => { setActiveTab('interviews'); setShowAnalysis(false); }}
            >
              Interviews
            </button>
          </div>
        </>
      )}

      {/* Tab Content */}
      <div className="recruitment-content">
        {activeTab === 'job-postings' && (
          <div className="job-postings-list">
            <div className="job-cards">
              {jobPostings.map((job, index) => (
                <div
                  key={job.id}
                  className="job-card"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="job-card-main">
                    <div className="job-info-left">
                      <div className="job-title-row">
                        <h4 className="job-title">{job.title}</h4>
                        <span className={`job-status-badge ${job.status.toLowerCase()}`}>
                          {job.status}
                        </span>
                      </div>
                      <div className="job-details-row">
                        <span className="job-detail"><Briefcase size={14} /> {job.department}</span>
                        <span className="job-detail"><Clock size={14} /> {job.type}</span>
                        <span className="job-detail"><MapPin size={14} /> {job.location}</span>
                        <span className="job-detail"><DollarSign size={14} /> {job.salary}</span>
                        <span className="job-detail"><Users size={14} /> {job.applicants} applicants</span>
                      </div>
                      <div className="job-posted-date">
                        <Calendar size={14} /> Posted {job.postedDate}
                      </div>
                    </div>
                    <div className="job-actions-right">
                      <button className="view-details-btn" onClick={() => handleViewDetails('Job', job)}>
                        <Eye size={16} /> View Details
                      </button>
                      <button className="icon-action-btn" onClick={() => handleViewDetails('Job', job)}><Edit size={16} /></button>
                      <button className="icon-action-btn delete" onClick={() => handleDeleteJob(job.id)}><Trash2 size={16} /></button>
                    </div>
                  </div>

                  <div className="job-card-footer">
                    <div className="footer-stat">
                      <span className="footer-label">Positions Available</span>
                      <span className="footer-value">2</span>
                    </div>
                    <div className="footer-stat">
                      <span className="footer-label">Total Applicants</span>
                      <span className="footer-value">{job.applicants}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'applicants' && (
          <div className="applicants-list">
            {!showAnalysis ? (
              <div className={`list-card ${isTransitioning ? 'exit-animation' : ''}`}>
                <h3 className="list-card-title">Applicant Tracking</h3>

                <div className="applicant-cards">
                  {applicants.map((app, index) => (
                    <div
                      key={app.id}
                      className="applicant-card"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="app-card-header">
                        <div className="app-info-main">
                          <div className="app-name-row">
                            <h4 className="app-name">{app.name}</h4>
                            <span className={`app-status-badge ${app.status}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className="app-email">{app.email}</p>
                        </div>
                        <div className="app-actions">
                          <button className="icon-action-btn" onClick={() => handleViewDetails('Applicant', app)}><Eye size={18} /></button>
                          <button className="icon-action-btn accept" onClick={() => handleUpdateApplicantStatus(app.id, 'interview')}><CheckCircle size={18} /></button>
                          <button className="icon-action-btn reject" onClick={() => handleUpdateApplicantStatus(app.id, 'rejected')}><XCircle size={18} /></button>
                        </div>
                      </div>

                      <div className="app-details-grid">
                        <div className="app-detail-item">
                          <span className="detail-label">Position:</span>
                          <span className="detail-value">{app.position}</span>
                        </div>
                        <div className="app-detail-item">
                          <span className="detail-label">Experience:</span>
                          <span className="detail-value">{app.experience}</span>
                        </div>
                        <div className="app-detail-item">
                          <span className="detail-label">Applied:</span>
                          <span className="detail-value">{app.appliedDate}</span>
                        </div>
                        <div className="app-detail-item">
                          <span className="detail-label">Match:</span>
                          <span className="detail-value">{app.match}</span>
                        </div>
                      </div>

                      <div className="app-skills">
                        {app.skills.map(skill => (
                          <span key={skill} className="skill-badge">{skill}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className={`smart-analysis-view ${isTransitioning ? 'analysis-exit' : ''}`}>
                {!analysisComplete ? (
                  <>
                    {/* Hero Section */}
                    <div className="analysis-hero">
                      <div className="hero-icon-wrap">
                        <Target size={40} color="white" />
                      </div>
                      <h3 className="hero-title">Smart AI-Powered Analysis</h3>
                      <p className="hero-desc">
                        Configure your ideal candidate criteria and let our intelligent system analyze<br />
                        2,500 applications to find the perfect matches for your role.
                      </p>
                    </div>

                    {/* Configuration Panel */}
                    <div className="analysis-config-card">
                      <div className="config-header">
                        <Settings size={20} color="#155DFC" />
                        <h4>Configure Analysis Criteria</h4>
                      </div>

                      <div className="config-grid">
                        <div className="config-item">
                          <label>Job Position</label>
                          <input type="text" placeholder="Senior Software Engineer" className="config-input" />
                        </div>

                        <div className="config-item">
                          <div className="label-row">
                            <label>Number of Top Candidates:</label>
                            <span className="range-val">3 - 10</span>
                          </div>
                          <input type="range" min="3" max="10" defaultValue="5" className="config-range" />
                          <div className="range-labels">
                            <span>3</span>
                            <span>10</span>
                          </div>
                        </div>

                        <div className="config-item">
                          <div className="label-row">
                            <label>Minimum Experience: 0 years</label>
                            <span className="range-val">0 - 15+</span>
                          </div>
                          <input type="range" min="0" max="15" defaultValue="5" className="config-range" />
                          <div className="range-labels">
                            <span>0</span>
                            <span>15+</span>
                          </div>
                        </div>

                        <div className="config-item">
                          <label>Required Skills</label>
                          <div className="skills-selection-grid">
                            {['React', 'TypeScript', 'Node.js', 'Python', 'Java', 'AWS', 'Docker', 'Kubernetes', 'GraphQL', 'MongoDB', 'PostgreSQL', 'Machine Learning', 'DevOps', 'Agile', 'Leadership'].map(skill => (
                              <button key={skill} className="skill-select-btn">{skill}</button>
                            ))}
                          </div>
                          <p className="selection-count">0 skills selected</p>
                        </div>

                        <div className="config-item">
                          <label>Minimum Education</label>
                          <div className="config-dropdown">
                            <span>Any</span>
                            <ChevronDown size={18} />
                          </div>
                        </div>

                        <div className="config-item">
                          <label>Preferred Location</label>
                          <div className="config-dropdown">
                            <span>Any Location</span>
                            <ChevronDown size={18} />
                          </div>
                        </div>

                        <div className="config-item full-width">
                          <div className="label-row">
                            <label>Max Salary Expectation: $200,000</label>
                            <span className="range-val">$50K - $200K</span>
                          </div>
                          <input type="range" min="50000" max="200000" step="5000" defaultValue="120000" className="config-range" />
                          <div className="range-labels">
                            <span>$50K</span>
                            <span>$200K</span>
                          </div>
                        </div>
                      </div>

                      <div className="config-footer">
                        <button className="start-analysis-btn" onClick={handleStartAnalysis}>
                          <Sparkles size={20} />
                          Start Smart Analysis
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="analysis-results-container">
                    {/* Summary Stats */}
                    <div className="analysis-summary-grid">
                      <div className="summary-card green">
                        <div className="summary-icon-box"><CheckCircle size={24} color="white" /></div>
                        <div className="summary-info">
                          <div className="summary-val">806</div>
                          <div className="summary-lbl">Qualified Candidates (70%+)</div>
                        </div>
                      </div>
                      <div className="summary-card blue">
                        <div className="summary-icon-box"><Target size={24} color="white" /></div>
                        <div className="summary-info">
                          <div className="summary-val">64%</div>
                          <div className="summary-lbl">Average Match Score</div>
                        </div>
                      </div>
                      <div className="summary-card purple">
                        <div className="summary-icon-box"><Users size={24} color="white" /></div>
                        <div className="summary-info">
                          <div className="summary-val">4</div>
                          <div className="summary-lbl">Top Candidates Selected</div>
                        </div>
                      </div>
                    </div>

                    <div className="results-header-row">
                      <div className="results-title-group">
                        <h3 className="results-title">Top 4 Candidates</h3>
                        <p className="results-subtitle">Selected from 2,500 applications based on your criteria</p>
                      </div>
                      <button className="reanalyze-btn" onClick={() => setAnalysisComplete(false)}>
                        Re-analyze
                      </button>
                    </div>

                    {/* Results Cards */}
                    <div className="results-cards-list">
                      {[
                        {
                          id: 1,
                          name: 'Jonathan Torres',
                          rank: '#1',
                          email: 'jonathan.torres@email.com',
                          location: 'Austin',
                          score: '84%',
                          experience: '15 years',
                          education: 'PhD',
                          salary: '$130,472',
                          certs: 2,
                          standouts: ['15+ years of experience', 'PhD degree', 'Led 16+ projects'],
                          skills: ['Machine Learning', 'PostgreSQL', 'Leadership', 'C++', 'Flask', 'Spring Boot', 'CI/CD', 'TypeScript', '+3 more']
                        },
                        {
                          id: 2,
                          name: 'Amanda Hernandez',
                          rank: '#2',
                          email: 'amanda.hernandez@email.com',
                          location: 'Los Angeles',
                          score: '84%',
                          experience: '15 years',
                          education: 'PhD',
                          salary: '$136,780',
                          certs: 2,
                          standouts: ['15+ years of experience', 'PhD degree', '2 professional certifications', 'Led 16+ projects'],
                          skills: ['Node.js', 'JavaScript', 'Flask', 'Machine Learning', 'REST API', 'Spring Boot', 'Kafka']
                        }
                      ].map((cand, index) => (
                        <div key={cand.id} className="candidate-result-card" style={{ animationDelay: `${index * 0.05}s` }}>
                          <div className="cand-top">
                            <div className="cand-main-info">
                              <div className="cand-avatar-wrap">
                                <Target size={24} color="#F0B100" />
                              </div>
                              <div className="cand-text-info">
                                <div className="cand-name-row">
                                  <h4>{cand.name}</h4>
                                  <span className="cand-rank">{cand.rank}</span>
                                </div>
                                <div className="cand-meta-row">
                                  <span className="cand-meta"><MapPin size={14} /> {cand.location}</span>
                                  <span className="cand-meta">{cand.email}</span>
                                </div>
                              </div>
                            </div>
                            <div className="cand-score-box">
                              <div className="score-val">{cand.score}</div>
                              <div className="score-lbl">Match Score</div>
                            </div>
                          </div>

                          <div className="cand-details-grid">
                            <div className="cand-detail">
                              <span className="detail-lbl">Experience</span>
                              <span className="detail-val">{cand.experience}</span>
                            </div>
                            <div className="cand-detail">
                              <span className="detail-lbl">Education</span>
                              <span className="detail-val">{cand.education}</span>
                            </div>
                            <div className="cand-detail">
                              <span className="detail-lbl">Salary</span>
                              <span className="detail-val">{cand.salary}</span>
                            </div>
                            {cand.certs && (
                              <div className="cand-detail">
                                <span className="detail-lbl">Certifications</span>
                                <span className="detail-val">{cand.certs}</span>
                              </div>
                            )}
                          </div>

                          <div className="cand-section">
                            <h5 className="section-title">Why this candidate stands out:</h5>
                            <div className="standout-tags">
                              {cand.standouts.map(s => <span key={s} className="standout-tag">{s}</span>)}
                            </div>
                          </div>

                          <div className="cand-section">
                            <h5 className="section-title">Key Skills:</h5>
                            <div className="skills-tags">
                              {cand.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                            </div>
                          </div>

                          <div className="cand-footer">
                            <button className="schedule-btn" onClick={() => alert(`Scheduling interview with ${cand.name}`)}>Schedule Interview</button>
                            <button className="view-cv-btn" onClick={() => alert(`Opening CV for ${cand.name}`)}>View Full CV</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'interviews' && (
          <div className="applicants-list">
            <div className="list-card">
              <h3 className="list-card-title">Scheduled Interviews</h3>
              <div className="applicant-cards">
                {applications.filter(app => app.status === 'interview').map((app, index) => (
                  <div
                    key={app.id}
                    className="applicant-card"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="app-card-header">
                      <div className="app-info-main">
                        <div className="app-name-row">
                          <h4 className="app-name">{app.name}</h4>
                          <span className="app-status-badge shortlisted">
                            Interviewing
                          </span>
                        </div>
                        <p className="app-email">{app.email}</p>
                      </div>
                      <div className="app-actions">
                        <button className="view-details-btn" onClick={() => alert(`Opening Interview details for ${app.name}`)}>
                          <Calendar size={16} /> Contact Candidate
                        </button>
                      </div>
                    </div>

                    <div className="app-details-grid">
                      <div className="app-detail-item">
                        <span className="detail-label">Position:</span>
                        <span className="detail-value">{app.position}</span>
                      </div>
                      <div className="app-detail-item">
                        <span className="detail-label">Applied Date:</span>
                        <span className="detail-value">{app.appliedDate}</span>
                      </div>
                      <div className="app-detail-item">
                        <span className="detail-label">Match Score:</span>
                        <span className="detail-value">{app.match}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {applications.filter(app => app.status === 'interview').length === 0 && (
                  <div className="rec-placeholder">No interviews scheduled yet. Approve applicants to invite them for interviews.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
