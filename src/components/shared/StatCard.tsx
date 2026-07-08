import React from 'react';
import Card from '../ui/Card';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  description,
  trend,
  className = '',
}) => {
  return (
    <Card className={`flex items-start justify-between ${className}`} hoverable>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{title}</span>
        <span className="text-2xl font-black text-zinc-900 tracking-tight">{value}</span>
        {description && <span className="text-xs text-zinc-500">{description}</span>}
        {trend && (
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            {trend}
          </span>
        )}
      </div>
      {icon && (
        <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
          {icon}
        </div>
      )}
    </Card>
  );
};
export default StatCard;
