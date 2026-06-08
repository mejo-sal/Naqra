import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import './employee.css';

/* ── Field config — drives the form dynamically ── */
const DEPARTMENTS = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations', 'Design'];
const EMP_TYPES   = ['Full-time', 'Part-time', 'Contract', 'Intern'];

const INITIAL_FORM = {
  fullName:       '',
  email:          '',
  phone:          '',
  joinDate:       '',
  role:           '',
  department:     '',
  salary:         '',
  employmentType: '',
  location:       '',
};

const FIELDS_ROW = [
  [
    { key: 'fullName',   label: 'Full Name',  type: 'text',   placeholder: 'Enter full name'       },
    { key: 'email',      label: 'Email',      type: 'email',  placeholder: 'Enter email'            },
  ],
  [
    { key: 'phone',      label: 'Phone',      type: 'tel',    placeholder: '+1 234 567 8900'        },
    { key: 'joinDate',   label: 'Join Date',  type: 'date',   placeholder: ''                       },
  ],
  [
    { key: 'role',       label: 'Role',       type: 'text',   placeholder: 'Enter role'             },
    { key: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, placeholder: 'Select department' },
  ],
  [
    { key: 'salary',          label: 'Salary',          type: 'number', placeholder: '0'              },
    { key: 'employmentType',  label: 'Employment Type', type: 'select', options: EMP_TYPES, placeholder: 'Select type' },
  ],
  [
    { key: 'location', label: 'Location', type: 'text', placeholder: 'City, Country' },
  ],
];

/* ── Chevron icon for selects ── */
const ChevronIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: 0.5, flexShrink: 0 }}>
    <path d="M4 6l4 4 4-4" stroke="#64748B" strokeWidth="1.33" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

/* ── Close icon ── */
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="#0A0A0A" strokeWidth="1.33" strokeLinecap="round"/>
  </svg>
);

/**
 * AddEmployeeModal
 *
 * Props:
 *   isOpen:    boolean
 *   onClose:   () => void
 *   onSubmit:  (formData) => Promise<void>   ← calls the API
 */
export default function AddEmployeeModal({ isOpen, onClose, onSubmit }) {
  const [form,      setForm]      = useState(INITIAL_FORM);
  const [errors,    setErrors]    = useState({});
  const [loading,   setLoading]   = useState(false);
  const [visible,   setVisible]   = useState(false);

  /* Animate in / out */
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  /* Reset form when modal closes */
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setForm(INITIAL_FORM);
        setErrors({});
        setLoading(false);
      }, 300); // wait for close animation
    }
  }, [isOpen]);

  /* Close on Escape key */
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') handleClose(); };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 280);
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  /*
   * Validation rules
   *
   * Phone valid formats:
   *   +1 234 567 8900   (international with spaces)
   *   +12345678900      (international compact)
   *   01234567890       (local, e.g. Egyptian)
   *   (555) 123-4567    (US style)
   *   555-123-4567      (dashes)
   * Rule: optional leading +, then 7-15 digits (spaces/dashes/dots/parens allowed)
   */
  const PHONE_REGEX = /^\+?[0-9][\d\s\-().]{6,17}$/;

  const validate = () => {
    const errs = {};

    if (!form.fullName.trim())
      errs.fullName = 'Full name is required';

    if (!form.email.trim())
      errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Enter a valid email (e.g. name@company.com)';

    if (!form.phone.trim())
      errs.phone = 'Phone number is required';
    else if (!PHONE_REGEX.test(form.phone.trim()))
      errs.phone = 'Enter a valid phone (e.g. +1 234 567 8900)';

    if (!form.role.trim())
      errs.role = 'Role / position is required';

    if (!form.department)
      errs.department = 'Please select a department';

    if (!form.employmentType)
      errs.employmentType = 'Please select an employment type';

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      await onSubmit(form);
      handleClose();
    } catch (err) {
      setErrors({ _submit: err.message || 'Failed to add employee' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen && !visible) return null;

  const modal = (
    /* Overlay */
    <div
      className={`emp-modal-overlay ${visible ? 'emp-modal-overlay--visible' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      {/* Modal box */}
      <div className={`emp-modal ${visible ? 'emp-modal--visible' : ''}`} role="dialog" aria-modal="true">

        {/* Close button */}
        <button className="emp-modal-close" onClick={handleClose} aria-label="Close" type="button">
          <CloseIcon />
        </button>

        {/* Header */}
        <div className="emp-modal-header">
          <h2 className="emp-modal-title">Add New Employee</h2>
          <p className="emp-modal-subtitle">Enter complete employee information</p>
        </div>

        {/* Form */}
        <form className="emp-modal-form" onSubmit={handleSubmit} noValidate>
          {FIELDS_ROW.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`emp-modal-row ${row.length === 1 ? 'emp-modal-row--single' : ''}`}
            >
              {row.map((field) => (
                <div key={field.key} className="emp-modal-field">
                  <label className="emp-modal-label" htmlFor={`emp-field-${field.key}`}>
                    {field.label}
                  </label>

                  {field.type === 'select' ? (
                    <div className="emp-modal-select-wrap">
                      <select
                        id={`emp-field-${field.key}`}
                        className={`emp-modal-select ${errors[field.key] ? 'emp-modal-input--error' : ''}`}
                        value={form[field.key]}
                        onChange={(e) => handleChange(field.key, e.target.value)}
                      >
                        <option value="" disabled>{field.placeholder}</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      <span className="emp-modal-select-icon"><ChevronIcon /></span>
                    </div>
                  ) : (
                    <input
                      id={`emp-field-${field.key}`}
                      className={`emp-modal-input ${errors[field.key] ? 'emp-modal-input--error' : ''}`}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={form[field.key]}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  )}

                  {errors[field.key] && (
                    <span className="emp-modal-field-error">{errors[field.key]}</span>
                  )}
                </div>
              ))}
            </div>
          ))}

          {/* Submit error */}
          {errors._submit && (
            <div className="emp-modal-submit-error">{errors._submit}</div>
          )}

          {/* Actions */}
          <div className="emp-modal-actions">
            <button
              type="submit"
              className="emp-modal-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="emp-modal-spinner" />
              ) : (
                'Add Employee'
              )}
            </button>
            <button
              type="button"
              className="emp-modal-cancel-btn"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
}
