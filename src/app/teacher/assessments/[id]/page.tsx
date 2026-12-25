import React from "react";
import { ClipboardList, FileText } from "lucide-react";
import { ItemAnalysis } from "@/components/teacher/assessments/ItemAnalysis";
import { Chip, StaffHead, StaffPage } from "@/components/shared/shell/StaffPage";
import { PageState } from "@/components/ui/PageState";
import { btnOutline } from "@/components/ui/styles";
import { assessmentTypeLabel } from "@/lib/assessment/type-label";
import { useAssessmentResults } from "@/lib/teacher/use-assessments";

/** One assessment's results over every class it was given to. */
export default function TeacherAssessmentResultsPage({ assessmentId, onNavigate }: { assessmentId: string; onNavigate?: (path: string) => void }) {
  const go = (p: string) => (onNavigate ? onNavigate(p) : (window.location.pathname = p));
  const [tries, setTries] = React.useState(0);
  const data = useAssessmentResults([assessmentId], tries)[assessmentId];
  const back = <button type="button" onClick={() => go("/teacher/assessments?tab=builder")} className={btnOutline}>All assessments</button>;

  if (data === "error") return <PageState title="The results did not load" text="The assessment may not exist, or it belongs to another teacher." onRetry={() => setTries((n) => n + 1)} action={back} />;
  if (!data) return <PageState loading title="Loading the results..." />;
  const a = data.assessment;
  return (
    <StaffPage>
      <StaffHead
        crumbs={[{ label: "Assessments", path: "/teacher/assessments" }, { label: a.title }]}
        onNavigate={go}
        title={a.title}
        chips={<><Chip icon={<ClipboardList />}>{assessmentTypeLabel(a.type)}</Chip><Chip icon={<FileText />}>{a.itemCount} item{a.itemCount === 1 ? "" : "s"}, {a.totalPoints} point{a.totalPoints === 1 ? "" : "s"}</Chip></>}
        actions={back}
      />
      <div className="mt-6"><ItemAnalysis data={data} /></div>
    </StaffPage>
  );
}
