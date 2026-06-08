import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useHR } from '../context/HRContext';
import './leave-requests.css';

const LEAVE_TYPES = [
  'Annual Leave',
  'Sick Leave',
  'Personal Leave',
  'Maternity Leave',
  'Paternity Leave',
  'Bereavement Leave',
  'Study Leave',
  'Unpaid Leave',
];

const INITIAL = { employeeId: '', type: '', reason: '', from: '', to: '' };

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);
const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity:0.5, flexShrink:0 }}>
    <path d="M4 6l4 4 4-4" stroke="#64748B" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function NewLeaveRequestModal({ isOpen, onClose, onSubmit }) {
  const { employees } = useHR();

  const [form,    setForm]    = useState(INITIAL);
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  /* Animate in/out */
  useEffect(() => {
    if (isOpen) requestAnimationFrame(() => setVisible(true));
    else        setVisible(false);
  }, [isOpen]);

  /* Reset on close */
  useEffect(() => {
    if (!isOpen) setTimeout(() => { setForm(INITIAL); setErrors({}); setLoading(false); }, 300);
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') handleClose(); };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]); // eslint-disable-line

  const handleClose = () => { setVisible(false); setTimeout(onClose, 280); };

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.employeeId)   e.employeeId = 'Please select an employee';
    if (!form.type)         e.type       = 'Please select leave type';
    if (!form.reason.trim())e.reason     = 'Reason is required';
    if (!form.from)         e.from       = 'Start date is required';
    if (!form.to)           e.to         = 'End date is required';
    else if (form.from && form.to && form.to < form.from)
                            e.to         = 'End date must be after start date';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const emp      = employees.find(em => String(em.id) === String(form.employeeId));
      const fromDate = new Date(form.from);
      const toDate   = new Date(form.to);
      const days     = Math.max(1, Math.round((toDate - fromDate) / 86400000) + 1);

      const fmt = (d) => d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });

      await onSubmit({
        employee:   emp?.name || '',
        department: emp?.department || '',
        type:       form.type,
        reason:     form.reason.trim(),
        from:       fmt(fromDate),
        to:         fmt(toDate),
        days,
        status:     'pending',
      });
      handleClose();
    } catch (err) {
      setErrors({ _submit: err.message || 'Failed to submit' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen && !visible) return null;

  const modal = (
    <div
      className={`lr-modal-overlay ${visible ? 'lr-modal-overlay--visible' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={`lr-modal ${visible ? 'lr-modal--visible' : ''}`} role="dialog" aria-modal="true">

        {/* Close button */}
        <button className="lr-modal-close" onClick={handleClose} type="button" aria-label="Close">
          <CloseIcon />
        </button>

        {/* Header */}
        <div className="lr-modal-header">
          <h2 className="lr-modal-title">Leave Request</h2>
          <p className="lr-modal-subtitle">Record employee requests</p>
        </div>

        {/* Form */}
        <form className="lr-modal-form" onSubmit={handleSubmit} noValidate>

          {/* Employee */}
          <div className="lr-modal-field">
            <label className="lr-modal-label" htmlFor="lr-field-emp">Employee</label>
            <div className="lr-modal-select-wrap">
              <select
                id="lr-field-emp"
                className={`lr-modal-select ${errors.employeeId ? 'lr-modal-input--error' : ''}`}
                value={form.employeeId}
                onChange={(e) => set('employeeId', e.target.value)}
              >
                <option value="" disabled>Select employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
              <span className="lr-modal-select-icon"><ChevronIcon /></span>
            </div>
            {errors.employeeId && <span className="lr-modal-field-error">{errors.employeeId}</span>}
          </div>

          {/* Type */}
          <div className="lr-modal-field">
            <label className="lr-modal-label" htmlFor="lr-field-type">Type</label>
            <div className="lr-modal-select-wrap">
              <select
                id="lr-field-type"
                className={`lr-modal-select ${errors.type ? 'lr-modal-input--error' : ''}`}
                value={form.type}
                onChange={(e) => set('type', e.target.value)}
              >
                <option value="" disabled>Select leave type</option>
                {LEAVE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <span className="lr-modal-select-icon"><ChevronIcon /></span>
            </div>
            {errors.type && <span className="lr-modal-field-error">{errors.type}</span>}
          </div>

          {/* Reason */}
          <div className="lr-modal-field">
            <label className="lr-modal-label" htmlFor="lr-field-reason">Reason</label>
            <input
              id="lr-field-reason"
              type="text"
              className={`lr-modal-input ${errors.reason ? 'lr-modal-input--error' : ''}`}
              placeholder="Enter reason"
              value={form.reason}
              onChange={(e) => set('reason', e.target.value)}
            />
            {errors.reason && <span className="lr-modal-field-error">{errors.reason}</span>}
          </div>

          {/* From / To — side by side */}
          <div className="lr-modal-row">
            <div className="lr-modal-field">
              <label className="lr-modal-label" htmlFor="lr-field-from">From</label>
              <input
                id="lr-field-from"
                type="date"
                className={`lr-modal-input ${errors.from ? 'lr-modal-input--error' : ''}`}
                value={form.from}
                onChange={(e) => set('from', e.target.value)}
              />
              {errors.from && <span className="lr-modal-field-error">{errors.from}</span>}
            </div>
            <div className="lr-modal-field">
              <label className="lr-modal-label" htmlFor="lr-field-to">To</label>
              <input
                id="lr-field-to"
                type="date"
                className={`lr-modal-input ${errors.to ? 'lr-modal-input--error' : ''}`}
                value={form.to}
                min={form.from || undefined}
                onChange={(e) => set('to', e.target.value)}
              />
              {errors.to && <span className="lr-modal-field-error">{errors.to}</span>}
            </div>
          </div>

          {/* Submit error */}
          {errors._submit && (
            <div className="lr-modal-submit-error">{errors._submit}</div>
          )}

          {/* Actions */}
          <div className="lr-modal-actions">
            <button type="submit" className="lr-modal-save-btn" disabled={loading}>
              {loading ? <span className="lr-modal-spinner" /> : 'Save Request'}
            </button>
            <button type="button" className="lr-modal-cancel-btn" onClick={handleClose} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
}
