import React from 'react';
import { statusBadgeStyle } from '../utils/formatters';

export default function StatusBadge({ status, className = '' }) {
  const label = String(status || 'unknown').replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${statusBadgeStyle(
        status
      )} ${className}`}
    >
      {label}
    </span>
  );
}
