import React from "react";
import { TuklasLogo } from "@/components/shared/TuklasLogo";
import { PageState } from "@/components/ui/PageState";

/**
 * The empty frame of a learner or staff page while the app is still asking the server who is signed in. The page itself starts
 * when that is known. So it is drawn once, in the right layout, and it asks for its data once.
 */
export function ShellFrame({ path }: { path: string }) {
  const learner = path.startsWith("/student");
  const staff = /^\/(teacher|admin)(\/|$)/.test(path);
  return (
    <div aria-busy="true" className="min-h-screen bg-tuklas-canvas">
      {learner && (
        <div className="hidden lg:flex fixed inset-y-0 left-0 w-[225px] bg-tuklas-sidebar flex-col items-center justify-between pt-6">
          <TuklasLogo variant="stacked" />
          <img src="/images/sidebar-school-bg.png" alt="" className="w-full h-[301px] [@media(max-height:809px)]:h-[150px] object-cover object-bottom" />
        </div>
      )}
      <div className={`bg-tuklas-topbar ${learner ? "lg:hidden" : ""}`}>
        <div className={`flex items-center h-14 px-4 mx-auto max-w-[1676px] ${learner ? "" : "xl:h-[72px] xl:px-7 min-[1600px]:h-[86px]"}`}>
          <TuklasLogo variant="horizontal" subtitle={staff ? `${path.startsWith("/admin") ? "Administrator" : "Teacher"} Portal • Grade 7` : ""} />
        </div>
      </div>
      <main id="main-content" className={learner ? "lg:pl-[225px]" : ""}><PageState loading title="Loading your page" /></main>
    </div>
  );
}
