import React, { useId } from "react";

/**
 * The tutor robot from the screen guide, drawn as a vector so it stays sharp and complete on the blue header
 * (the PNG in public/images is cut out for white cards). "head" is the round avatar beside the tutor's messages.
 */
export function TutorRobot({ part = "full", className = "" }: { part?: "full" | "head"; className?: string }) {
  const id = useId();
  const white = `url(#${id}w)`;
  const blue = `url(#${id}b)`;
  return (
    <svg viewBox={part === "head" ? "17 12 114 114" : "18 14 108 148"} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#F4F5FC" />
          <stop offset="1" stopColor="#D5DAF0" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#4BA3FB" />
          <stop offset="1" stopColor="#1C63D8" />
        </linearGradient>
      </defs>
      {/* antenna, far ear */}
      <rect x="68.6" y="26" width="3.6" height="13" fill="#2F7FE8" />
      <circle cx="70.4" cy="22.6" r="5.6" fill={blue} />
      <ellipse cx="116.5" cy="74" rx="4.6" ry="11.5" fill={blue} />
      {part === "full" && (
        <>
          <ellipse cx="102.5" cy="120.5" rx="6" ry="8.5" transform="rotate(-24 102.5 120.5)" fill="#1C57C4" />
          <ellipse cx="107.6" cy="132" rx="6.6" ry="14.6" transform="rotate(-22 107.6 132)" fill={white} />
          <ellipse cx="42.6" cy="120" rx="8" ry="10" transform="rotate(24 42.6 120)" fill={blue} />
          <ellipse cx="34.8" cy="133" rx="7.6" ry="15.4" transform="rotate(20 34.8 133)" fill={white} />
        </>
      )}
      <path d="M52 105 C46 114 44.6 124 47 134 C51 148 61 158.5 72 158.5 C85 158.5 95 148 98.4 133 C100.4 122 97.5 112 91 105 Z" fill={white} />
      <ellipse cx="74.5" cy="105" rx="19.5" ry="5.6" fill="#1F5CCB" />
      {part === "full" && (
        <>
          <path d="M79.8 117.8 L87 121 Q88 121.5 88 122.6 L88 131 Q88 132 87.2 132.6 L80.8 136 Q79.8 136.6 78.8 136 L72.6 132.6 Q71.8 132 71.8 131 L71.8 122.6 Q71.8 121.5 72.8 121 Z" fill={blue} />
          <path d="M74.4 122.4 L78.6 126.8 L85.6 121.6" fill="none" stroke="#DCEBFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {/* head */}
      <path d="M74 37.5 C102 37.5 116.5 51 116.5 71 C116.5 92 100 103.5 74 103.5 C48 103.5 31 92 31 71 C31 51 46 37.5 74 37.5 Z" fill={white} />
      <ellipse cx="32" cy="74" rx="7.4" ry="13.4" fill="#1A5BCB" />
      <ellipse cx="28.8" cy="74" rx="5.9" ry="10.6" fill={blue} />
      <rect x="47" y="54.4" width="62.6" height="36" rx="17.5" fill="#0A2558" />
      <ellipse cx="65" cy="71.4" rx="5" ry="6.1" fill="#8ADCFB" />
      <ellipse cx="94" cy="71" rx="4.6" ry="6.1" fill="#8ADCFB" />
      <path d="M73.6 79.6 Q80 82 86.4 79.6 Q84.6 84.4 80 84.4 Q75.4 84.4 73.6 79.6 Z" fill="#4FB4F3" />
    </svg>
  );
}

/** The tutor's round picture. */
export function TutorAvatar({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`rounded-full overflow-hidden shrink-0 bg-[#2344AF] flex items-end justify-center ${className}`}>
      <TutorRobot part="head" className="w-full h-full" />
    </span>
  );
}
