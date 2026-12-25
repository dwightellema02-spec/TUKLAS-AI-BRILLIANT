import React from "react";

export interface WelcomeHeaderProps {
  studentName: string;
  gradeLevel?: number;
  subject?: string;
  term?: string;
}

/** Welcome banner: the full picture on a computer, a blue card with the learner's name on a phone. */
export function WelcomeHeader({ studentName, gradeLevel = 7, subject = "Mathematics", term = "Term 1" }: WelcomeHeaderProps) {
  const first = studentName.split(/\s+/)[0];
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl shadow-card md:hidden min-h-[148px] flex items-center bg-gradient-to-r from-[#1F3E9E] via-[#2A5CBF] to-[#6EA6EA] text-white">
        <img
          src="/images/banner-students-mobile-right.png"
          alt=""
          aria-hidden="true"
          className="absolute right-0 inset-y-0 h-full w-[56%] object-cover object-right pointer-events-none [mask-image:linear-gradient(to_right,transparent,#000_30%)]"
        />
        <div className="relative z-10 pl-4 py-4 w-[52%]">
          <h1 className="text-[19px] font-bold leading-tight">
            Welcome back, {first}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1.5 text-[12px] font-semibold leading-snug">
            Grade {gradeLevel} {subject} • DepEd MATATAG <span className="whitespace-nowrap">{term}</span>
          </p>
          <p className="mt-1.5 text-[12px] text-blue-50 leading-snug">Master your lessons, build your skills!</p>
        </div>
      </div>
      <div className="hidden md:block">
        <h1 className="sr-only">Welcome back, {studentName}!</h1>
        <img
          src="/images/banner-welcome-dashboard.png"
          width={1406}
          height={248}
          alt="Welcome to Tuklas! Discover. Learn. Grow. Master the lessons, build your skills, and reach your full potential!"
          className="w-full h-auto rounded-[20px] shadow-card"
        />
      </div>
    </div>
  );
}
