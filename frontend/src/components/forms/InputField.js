import React from 'react';

export default function InputField({
  label, name, type = 'text', value, onChange,
  placeholder, required, error, options, rows,
  disabled = false, hint
}) {
  const baseClass = `form-control ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''} ${disabled ? 'bg-slate-50 cursor-not-allowed' : ''}`;

  const renderInput = () => {
    if (type === 'select') {
      return (
        <select name={name} value={value} onChange={onChange} className={baseClass} required={required} disabled={disabled}>
          <option value="">Select...</option>
          {options?.map(opt => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      );
    }

    if (type === 'textarea') {
      return (
        <textarea
          name={name} value={value} onChange={onChange}
          placeholder={placeholder} required={required}
          rows={rows || 3} disabled={disabled}
          className={baseClass}
        />
      );
    }

    return (
      <input
        type={type} name={name} value={value} onChange={onChange}
        placeholder={placeholder} required={required}
        disabled={disabled} className={baseClass}
      />
    );
  };

  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {renderInput()}
      {hint  && !error && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
