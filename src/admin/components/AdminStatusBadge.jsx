import React from 'react';
import StatusBadge from './StatusBadge';

export default function AdminStatusBadge({ status, size = 'md' }) {
  return <StatusBadge status={status} size={size} />;
}
