import React from "react";

interface TuklasLogoProps {
  /** "horizontal" for top navbars (Home, Teacher, Mobile); "stacked" for the Learner left sidebar */
  variant?: "horizontal" | "stacked";
  /** Subtitle beneath "Tuklas". Defaults to "Learn • Practice • Excel". Use "Teacher Portal • Grade 7" for Teacher views. */
  subtitle?: string;
  /** "lg" is the larger home page logo; other pages use the default. */
  size?: "md" | "lg";
  /** Optional className override */
  className?: string;
}

export const TuklasLogo: React.FC<TuklasLogoProps> = ({
  variant = "horizontal",
  subtitle = "Learn • Practice • Excel",
  size = "md",
  className = "",
}) => {
  const icon = (
    <svg
      viewBox="0 0 64 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={variant === "stacked" ? "w-[74px] h-[62px] [@media(min-height:900px)]:w-[98px] [@media(min-height:900px)]:h-[82px] shrink-0" : size === "lg" ? "w-11 h-10 min-[1400px]:w-14 min-[1400px]:h-12 shrink-0" : "w-10 h-9 shrink-0"}
      aria-hidden="true"
    >
      {/* Top 5-point glowing star */}
      <path
        d="M32 3L35.4 11.4L44.5 12.1L37.5 18L39.7 26.8L32 22L24.3 26.8L26.5 18L19.5 12.1L28.6 11.4L32 3Z"
        fill="#FACC15"
      />
      {/* Left sparkle */}
      <path
        d="M14 14L15.1 16.9L18 18L15.1 19.1L14 22L12.9 19.1L10 18L12.9 16.9L14 14Z"
        fill="#FDE047"
      />
      {/* Right sparkle */}
      <path
        d="M52 8L53.3 11.2L56.5 12.5L53.3 13.8L52 17L50.7 13.8L47.5 12.5L50.7 11.2L52 8Z"
        fill="#FACC15"
      />
      {/* Small dot accents */}
      <circle cx="8" cy="28" r="1.4" fill="#93C5FD" />
      <circle cx="57" cy="24" r="1.4" fill="#FDE047" />
      {/* Open book left page */}
      <path
        d="M32 30C26.5 26 17.5 25.5 10 27.5V46C17.5 44 26.5 44.5 32 48.5V30Z"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Open book right page */}
      <path
        d="M32 30C37.5 26 46.5 25.5 54 27.5V46C46.5 44 37.5 44.5 32 48.5V30Z"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Page lines left */}
      <path d="M15 33C19.5 32.2 24.5 32.6 28 34.8" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M15 38.5C19.5 37.7 24.5 38.1 28 40.3" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      {/* Page lines right */}
      <path d="M49 33C44.5 32.2 39.5 32.6 36 34.8" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M49 38.5C44.5 37.7 39.5 38.1 36 40.3" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      {/* Bottom book spine cover */}
      <path
        d="M6 31V49.5C15.5 47 25.5 47.5 32 51.5C38.5 47.5 48.5 47 58 49.5V31"
        stroke="#E2E8F0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (variant === "stacked") {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        {icon}
        <span className="mt-1 text-2xl [@media(min-height:900px)]:text-[40px] font-extrabold tracking-tight text-white leading-none">
          Tuklas
        </span>
        {subtitle && (
          <span className="mt-1 [@media(min-height:900px)]:mt-2 text-[11px] [@media(min-height:900px)]:text-[14.5px] font-medium tracking-wide [@media(min-height:900px)]:tracking-normal text-blue-100/95">
            {subtitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {icon}
      <div className="flex flex-col leading-tight">
        <span className={`${size === "lg" ? "text-[22px] min-[1400px]:text-[27px]" : "text-xl"} font-extrabold tracking-tight text-white leading-none`}>
          Tuklas
        </span>
        {subtitle && (
          <span className={`${size === "lg" ? "mt-1 text-[10px] min-[1400px]:text-xs" : "mt-0.5 text-[10px]"} font-medium tracking-wide text-blue-200/90 whitespace-nowrap`}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default TuklasLogo;
