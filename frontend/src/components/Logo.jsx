import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`logo ${className}`}>
      <svg 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="4" y="10" width="4" height="10" rx="2"></rect>
        <rect x="10" y="6" width="4" height="14" rx="2"></rect>
        <rect x="16" y="2" width="4" height="18" rx="2"></rect>
      </svg>
      <span>KanbanPro</span>
    </Link>
  );
}