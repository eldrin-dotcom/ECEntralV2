import React from 'react';
import { cn } from '../../lib/utils';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ 
  title = 'Something went wrong', 
  description, 
  onRetry, 
  className 
}: ErrorStateProps) {
  return (
    <div className={cn("py-16 flex flex-col items-center justify-center text-center px-4", className)}>
      <div className="mx-auto h-12 w-12 text-danger-400 mb-4 flex items-center justify-center">
        <AlertCircle className="w-full h-full" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{description}</p>
      )}
      {onRetry && (
        <div className="mt-6">
          <Button variant="danger" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
