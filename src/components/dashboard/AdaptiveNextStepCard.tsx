import React from "react";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { AdaptiveRecommendationCard } from "@/components/adaptive/AdaptiveRecommendationCard";
import { Panel } from "@/components/ui/Panel";
import type { AdaptiveRecommendationDTO } from "@/lib/adaptive/adaptive-types";

export interface AdaptiveNextStepCardProps {
  recommendation: AdaptiveRecommendationDTO | null;
  onStartActivity: (rec: AdaptiveRecommendationDTO) => void;
  onAskTutor?: (rec: AdaptiveRecommendationDTO) => void;
  onDismiss: (recId: string) => void;
  onRefresh: () => void;
  refreshing?: boolean;
}

export function AdaptiveNextStepCard({ recommendation, onStartActivity, onAskTutor, onDismiss, onRefresh, refreshing = false }: AdaptiveNextStepCardProps) {
  if (recommendation)
    return (
      <AdaptiveRecommendationCard
        recommendation={recommendation}
        onStartActivity={onStartActivity}
        onAskTutor={onAskTutor}
        onDismiss={onDismiss}
        onRefresh={onRefresh}
        loading={refreshing}
        className="h-full"
      />
    );
  return (
    <Panel icon={<Sparkles className="text-tuklas-primary" />} title="Your Next Step (Adaptive)" className="h-full">
      <div className="flex items-start gap-3">
        <CheckCircle2 aria-hidden="true" className="w-7 h-7 text-[#3BAA5C] shrink-0" />
        <div>
          <p className="text-[15px] font-semibold text-tuklas-topbar">You are currently on track!</p>
          <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">Keep going with your lessons, or finish a practice set to get a new suggestion.</p>
          <button type="button" onClick={onRefresh} disabled={refreshing} className="mt-3 h-10 px-4 rounded-lg border-[1.5px] border-tuklas-primary text-tuklas-primary text-sm font-semibold inline-flex items-center gap-2 hover:bg-blue-50 disabled:opacity-60">
            <RefreshCw aria-hidden="true" className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Check for my next step
          </button>
        </div>
      </div>
    </Panel>
  );
}
