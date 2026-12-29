import React from 'react';

interface LogoProps {
  color?: string;
  className?: string;
}

export const LayungLogo = ({ color = "white", className = "w-12 h-12" }: LogoProps) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="50" cy="50" r="42" stroke={color} strokeWidth="8" />
    <path d="M35 45 A 15 15 0 0 1 65 45" stroke={color} strokeWidth="5" strokeLinecap="round" />
    <path d="M12 58 C 30 52, 45 52, 55 45" stroke={color} strokeWidth="5" strokeLinecap="round" />
    <path d="M55 45 C 65 55, 80 50, 88 42" stroke={color} strokeWidth="5" strokeLinecap="round" />
    <path d="M55 45 C 55 65, 40 75, 28 85" stroke={color} strokeWidth="5" strokeLinecap="round" />
    <path d="M55 45 C 60 65, 75 75, 80 82" stroke={color} strokeWidth="5" strokeLinecap="round" />
  </svg>
);