import React from "react";

interface RecoverLogoProps {
  size?: number;
  color?: string;
}

export function RecoverLogo({ size = 32, color = "#059669" }: RecoverLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 5 arcing dots on top-left */}
      <circle cx="24" cy="27" r="3.4" fill={color} />
      <circle cx="31" cy="20" r="4.2" fill={color} />
      <circle cx="40" cy="15.5" r="4.8" fill={color} />
      <circle cx="51" cy="15" r="4.4" fill={color} />
      <circle cx="61.5" cy="17.5" r="3.8" fill={color} />

      {/* Organic spiral */}
      <path
        d="M 69 24
           C 81 33, 86 50, 81 65
           C 75 82, 57 90, 40 86
           C 22 82, 12 65, 15 47
           C 18 32, 31 23, 46 24
           C 60 25, 69 36, 68 50
           C 67 62, 57 70, 45 69
           C 35 68, 29 59, 31 49
           C 33 41, 41 37, 49 39
           C 54 40, 56 45, 54 50
           C 52 54, 47 55, 44 52"
        stroke={color}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
