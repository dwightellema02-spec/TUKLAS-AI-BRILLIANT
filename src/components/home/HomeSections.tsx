import React, { useRef } from "react";
import { ArrowRight, Award, BookOpen, Check, CheckCircle2, GraduationCap, SearchCheck, ShieldCheck, Users } from "lucide-react";
import { goToInlineAuth } from "@/components/auth/AuthModal";
import { StepIcon } from "@/components/shared/AdaptiveLoop";
import { Section } from "@/components/shared/Section";
import { btnOutline, btnPrimary } from "@/components/ui/styles";
import { useCourseUnits } from "@/lib/curriculum/course-units";
import type { HomeText } from "@/lib/i18n/home-lang";

const card = "rounded-2xl border border-[#D9E2F5] bg-white shadow-card";
const iconBox = "shrink-0 w-11 h-11 rounded-xl bg-[#DDE9FE] text-tuklas-primary flex items-center justify-center [&>svg]:w-[22px] [&>svg]:h-[22px]";

function About({ text }: { text: HomeText["about"] }) {
  const icons = [<BookOpen />, <CheckCircle2 />, <SearchCheck />, <Award />];
  return (
    <Section id="about" badge={text.badge} title={text.title} text={text.text}>
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {text.cards.map((c, i) => (
          <li key={c.title} className={`${card} p-5 flex xl:flex-col gap-4`}>
            <span aria-hidden="true" className={iconBox}>{icons[i]}</span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-tuklas-topbar leading-snug">{c.title}</h3>
              <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Features({ text }: { text: HomeText["features"] }) {
  const icons = [<GraduationCap />, <Users />, <ShieldCheck />];
  return (
    <Section id="features" badge={text.badge} title={text.title} text={text.text} tone="canvas">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5">
        {text.groups.map((g, i) => (
          <div key={g.title} className={`${card} p-5 sm:p-6`}>
            <h3 className="flex items-center gap-3 text-lg font-bold text-tuklas-topbar leading-snug"><span aria-hidden="true" className={iconBox}>{icons[i]}</span>{g.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {g.items.map((item) => <li key={item} className="flex items-start gap-2.5 text-[15px] text-slate-700 leading-snug"><Check aria-hidden="true" className="w-[18px] h-[18px] mt-0.5 text-mastery-mastered shrink-0" strokeWidth={2.6} /><span>{item}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function HowItWorks({ text, names }: { text: HomeText["how"]; names: string[] }) {
  return (
    <Section id="how-it-works" badge={text.badge} title={text.title} text={text.text}>
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
        {names.map((name, i) => (
          <li key={name} className={`${card} p-4 sm:p-5 flex sm:block gap-3.5`}>
            <span className="flex max-sm:flex-col items-center gap-2 sm:gap-2.5 shrink-0">
              <span aria-hidden="true" className="w-8 h-8 rounded-full bg-tuklas-primary text-white text-[15px] font-bold flex items-center justify-center">{i + 1}</span>
              <StepIcon index={i} className="text-[22px]" />
            </span>
            <div className="min-w-0">
              <h3 className="sm:mt-3 text-base font-bold text-tuklas-topbar leading-snug">{name}</h3>
              <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{text.steps[i]}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className={`${card} mt-4 lg:mt-5 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-x-10 gap-y-4`}>
        <div>
          <h3 className="text-lg font-bold text-tuklas-topbar leading-snug">{text.rulesTitle}</h3>
          <p className="mt-2 text-[15px] text-slate-700 leading-relaxed">{text.rulesText}</p>
          <p className="mt-3 text-[15px] text-slate-700 leading-relaxed">{text.start}</p>
        </div>
        <table className="w-full text-[15px] text-left">
          <thead><tr className="text-sm text-slate-600"><th scope="col" className="pb-2 pr-4 font-semibold">{text.whenHead}</th><th scope="col" className="pb-2 font-semibold w-[42%]">{text.thenHead}</th></tr></thead>
          <tbody>{text.rules.map(([when, then]) => <tr key={when} className="border-t border-[#E8EEFB] align-top"><td className="py-2.5 pr-4 text-slate-700">{when}</td><td className="py-2.5 font-semibold text-tuklas-topbar">{then}</td></tr>)}</tbody>
        </table>
      </div>
    </Section>
  );
}

/** The units that are really in the app now, read from the course itself. */
function Course({ text }: { text: HomeText["course"] }) {
  const box = useRef<HTMLDivElement>(null);
  const units = useCourseUnits(box);
  return (
    <Section id="curriculum" badge={text.badge} title={text.title} text={text.text} tone="canvas">
      <div ref={box} className="min-h-[150px]">
        {units ? (
          <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
            {units.map((u) => (
              <li key={u.id} className={`${card} p-5 sm:p-6`}>
                <p className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center h-7 px-3 rounded-full bg-[#E7EEFD] text-[#1E40AF] text-sm font-semibold whitespace-nowrap">{u.term}</span>
                  <span className="text-sm font-medium text-slate-600 whitespace-nowrap">{text.lessons(u.lessons)}</span>
                </p>
                <h3 className="mt-3 text-lg font-bold text-tuklas-topbar leading-snug">{u.title}</h3>
                {u.about && <p className="mt-1.5 text-[15px] text-slate-700 leading-relaxed">{u.about}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-2xl border border-dashed border-[#C9D3EA] bg-white px-4 py-12 text-center text-[15px] text-slate-600">{units === null ? text.failed : text.loading}</p>
        )}
      </div>
    </Section>
  );
}

/** Everything below the sign-in part of the home page. */
export function HomeSections({ text, signedIn, onDashboard, onPrivacy }: { text: HomeText; signedIn: boolean; onDashboard: () => void; onPrivacy: () => void }) {
  return (
    <>
      <About text={text.about} />
      <Features text={text.features} />
      <HowItWorks text={text.how} names={text.loop.steps} />
      <Course text={text.course} />
      <Section id="research-privacy" badge={text.safety.badge} title={text.safety.title} tone="navy">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3.5">
          {text.safety.points.map((p) => <li key={p} className="flex items-start gap-3 text-[15px] sm:text-base text-blue-50 leading-relaxed"><ShieldCheck aria-hidden="true" className="w-5 h-5 mt-1 text-tuklas-gold shrink-0" />{p}</li>)}
        </ul>
        <button type="button" onClick={onPrivacy} className="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-lg border-[1.5px] border-white/70 text-white text-[15px] font-semibold hover:bg-white/10">{text.privacy.read}<ArrowRight aria-hidden="true" className="w-4 h-4" /></button>
      </Section>
      <section className="bg-tuklas-canvas">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-x-8 gap-y-5">
          <div>
            <h2 className="text-2xl font-bold text-tuklas-topbar leading-tight">{text.start.title}</h2>
            <p className="mt-1.5 text-[15px] sm:text-base text-slate-700">{signedIn ? text.auth.signedIn : text.start.text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {signedIn ? (
              <button type="button" onClick={onDashboard} className={btnPrimary}>{text.nav.dashboard}<ArrowRight aria-hidden="true" className="w-4 h-4" /></button>
            ) : (
              <>
                <button type="button" onClick={() => goToInlineAuth(false)} className={btnPrimary}>{text.nav.signIn}</button>
                <button type="button" onClick={() => goToInlineAuth(true)} className={btnOutline}>{text.nav.register}</button>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
