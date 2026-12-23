import React from "react";
import { FileQuestion } from "lucide-react";
import { PageState } from "@/components/ui/PageState";
import { btnPrimary } from "@/components/ui/styles";

export interface NotFoundProps {
  onNavigateHome?: () => void;
}

export default function NotFound({ onNavigateHome }: NotFoundProps) {
  return (
    <PageState
      icon={<FileQuestion />}
      title="Page Not Found"
      text="This page does not exist, or it was moved. Check the address, or go back to the home page."
      action={<button type="button" onClick={() => (onNavigateHome ? onNavigateHome() : (window.location.href = "/"))} className={btnPrimary}>Return to Home</button>}
    />
  );
}
