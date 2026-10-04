import React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, icon, error, id, ...props }, ref) => {
    const backupId = React.useId();
    const inputId = id || backupId;

    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 flex items-center justify-center">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full rounded-[16px] border-2 border-transparent bg-slate-100/80 px-4 py-3.5 text-[15px] text-slate-900 placeholder:text-slate-500 transition-all focus:outline-none focus:bg-white focus:shadow-[0_4px_20px_-4px_rgba(41,196,240,0.15)]",
              !error && "focus:border-[#29C4F0]",
              error && "focus:border-danger-500 focus:shadow-[0_4px_20px_-4px_rgba(239,68,68,0.15)] bg-danger-50/50",
              icon ? "pl-11" : "",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-sm text-danger-600">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
