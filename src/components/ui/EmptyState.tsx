import React from 'react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("py-20 flex flex-col items-center justify-center text-center px-6 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-sm", className)}>
      {icon && (
        <div className="mx-auto h-16 w-16 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full mb-5 flex items-center justify-center shadow-inner">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
      {description && (
        <p className="text-base text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">{description}</p>
      )}
      {action && (
        <div className="mt-8">
          <Button 
            onClick={action.onClick} 
            as={action.href ? 'a' : 'button'} 
            href={action.href}
            variant="primary"
          >
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}
