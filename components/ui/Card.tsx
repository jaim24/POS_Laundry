import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hover?: boolean;
}

export function Card({ children, className = '', hover = false, ...props }: CardProps) {
  return (
    <div
      className={`
        bg-[var(--surface)] border border-[var(--border-light)]
        rounded-[var(--radius-card)] overflow-hidden shadow-sm
        ${hover ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[var(--border)] cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
