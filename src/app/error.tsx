import React, { Component, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { PageState } from "@/components/ui/PageState";
import { btnOutline } from "@/components/ui/styles";

/** Shown in place of a page that stopped working. The menu around it stays, so the person can open another page. */
export class PageErrorBoundary extends Component<{ path: string; onNavigateHome: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(before: { path: string }) {
    if (this.state.failed && before.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <PageState
        icon={<AlertCircle />}
        title="This page stopped working"
        text="Please try again. If it happens again, go back to the home page and tell your teacher or administrator."
        onRetry={() => this.setState({ failed: false })}
        action={<button type="button" onClick={this.props.onNavigateHome} className={btnOutline}>Go to Home</button>}
      />
    );
  }
}
