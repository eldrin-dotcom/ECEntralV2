import React from 'react';
import { cn } from '../../lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
}

export function Skeleton({ className, variant = 'rectangular', ...props }: SkeletonProps) {
  const baseStyles = "animate-pulse bg-slate-200/60 dark:bg-slate-700/60";
  
  const variants = {
    text: "h-4 w-full rounded",
    circular: "rounded-full",
    rectangular: "rounded-2xl",
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props} />
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("card-premium p-6 space-y-5", className)}>
      <Skeleton variant="rectangular" className="w-full h-44" />
      <div className="space-y-2">
        <Skeleton variant="text" className="w-3/4" />
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-5/6" />
      </div>
    </div>
  );
}
