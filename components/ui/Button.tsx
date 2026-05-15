import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'medium',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const baseStyles = 'font-medium rounded-[var(--radius-btn)] transition-all duration-200 inline-flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] hover:shadow-[0_4px_12px_rgba(99,102,241,0.25)] hover:-translate-y-[1px]',
    secondary: 'bg-white border border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--neutral-light)] hover:border-gray-300',
    ghost: 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--neutral-light)]',
    destructive: 'bg-[var(--error-bg)] text-[var(--error)] hover:bg-red-200',
  };

  const sizeStyles = {
    small: 'h-8 px-3 text-sm',
    medium: 'h-10 px-4 text-[15px]',
    large: 'h-12 px-6 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
