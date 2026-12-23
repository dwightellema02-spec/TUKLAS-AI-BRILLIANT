import React from "react";
import { ArrowLeft } from "lucide-react";
import { PrivacyNoticeView } from "@/components/privacy/PrivacyNoticeView";

export default function PrivacyPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  return (
    <div className="px-4 sm:px-6 py-6 lg:py-9">
      <div className="max-w-3xl mx-auto">
        <button type="button" onClick={() => (onNavigate ? onNavigate("/") : (window.location.pathname = "/"))} className="inline-flex items-center gap-2 min-h-[36px] text-[15px] font-semibold text-tuklas-primary hover:underline">
          <ArrowLeft aria-hidden="true" className="w-[18px] h-[18px]" />
          Back to Home
        </button>
        <div className="mt-3 bg-white rounded-2xl border border-[#D9E2F5] shadow-card p-5 sm:p-8">
          <h1 className="text-2xl lg:text-[28px] font-bold text-tuklas-topbar leading-tight mb-5">Privacy Notice</h1>
          <PrivacyNoticeView />
        </div>
      </div>
    </div>
  );
}
