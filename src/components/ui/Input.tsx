import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1">
        {label && (
          <label className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-all duration-200 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/10 disabled:opacity-50 disabled:bg-zinc-50 ${
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200'
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs font-medium text-rose-600">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
