import React from 'react';
import Badge from '../ui/Badge';

export interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();

  if (normalized === 'taken' || normalized === 'completed' || normalized === 'approved') {
    return <Badge variant="success">{status}</Badge>;
  }
  
  if (normalized === 'missed' || normalized === 'rejected') {
    return <Badge variant="danger">{status}</Badge>;
  }

  if (normalized === 'pending' || normalized === 'unread') {
    return <Badge variant="warning">{status}</Badge>;
  }

  if (normalized === 'read' || normalized === 'replied') {
    return <Badge variant="info">{status}</Badge>;
  }

  return <Badge variant="neutral">{status}</Badge>;
};
export default StatusBadge;
