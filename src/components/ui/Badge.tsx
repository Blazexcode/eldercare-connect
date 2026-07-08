import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold';
  
  const variants = {
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-150',
    warning: 'bg-amber-50 text-amber-700 border border-amber-150',
    danger: 'bg-rose-50 text-rose-700 border border-rose-150',
    info: 'bg-teal-50 text-teal-700 border border-teal-150',
    neutral: 'bg-zinc-100 text-zinc-700 border border-zinc-200',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};
export default Badge;
