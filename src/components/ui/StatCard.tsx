import React from 'react';
import { cn } from '../../lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    label: string;
  };
  className?: string;
}

export function StatCard({ title, value, icon, trend, className }: StatCardProps) {
  return (
    <div className={cn("card-premium p-5", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</h3>
        <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-2.5 rounded-lg flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
        {trend && (
          <div className={cn(
            "flex items-center text-sm font-medium",
            trend.value >= 0 ? "text-success-600" : "text-danger-600"
          )}>
            {trend.value >= 0 ? (
              <TrendingUp className="w-4 h-4 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 mr-1" />
            )}
            <span>{Math.abs(trend.value)}% {trend.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
