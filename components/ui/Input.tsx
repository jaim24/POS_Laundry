import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--neutral)]">
            {icon}
          </div>
        )}
        <input
          className={`
            h-11 w-full px-4 text-[15px] transition-all
            bg-[var(--surface)] border border-[var(--border)]
            rounded-[var(--radius-btn)]
            focus:outline-none focus:border-[var(--primary)] focus:ring-[3px] focus:ring-indigo-50
            placeholder:text-[var(--neutral)]
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
            ${icon ? 'pl-10' : ''}
            ${error ? 'border-[var(--error)] focus:ring-red-50 focus:border-[var(--error)]' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-[var(--error)] mt-0.5 font-medium">{error}</span>
      )}
    </div>
  );
}
