import apiFetch from './api';

export const getRecruitmentStats = () => apiFetch('/recruitment/stats/');
export const getJobs = () => apiFetch('/recruitment/jobs/');
export const getApplicants = () => apiFetch('/recruitment/applicants/');
export const submitApplication = (data) => apiFetch('/recruitment/apply/', { method: 'POST', body: JSON.stringify(data) });
