import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, options, className = '', ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <select
        className={`
          h-[38px] px-[14px] py-[10px] text-[14px]
          bg-[var(--surface)] border border-[var(--border)]
          rounded-md
          focus:outline-none focus:border-[var(--primary)] focus:ring-[3px] focus:ring-[rgba(99,102,241,0.12)]
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-[var(--error)]' : ''}
          ${className}
        `}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="text-sm text-[var(--error)]">{error}</span>
      )}
    </div>
  );
}
