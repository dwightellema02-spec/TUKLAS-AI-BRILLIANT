import React from "react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/shared/Section";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AuthModal } from "@/components/auth/AuthModal";
import { AdaptiveLoopStrip } from "@/components/shared/AdaptiveLoop";
import { useAuth } from "@/lib/auth/auth-context";
import { useHomeText } from "@/lib/i18n/home-lang";
import {
  BookOpen,
  Check,
  CheckCircle2,
  TrendingUp,
  Award,
  ArrowRight,
  Users,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";

export interface LandingPageProps {
  onNavigate?: (path: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const { user } = useAuth();
  const text = useHomeText();
  const handleNav = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.pathname = path;
    }
  };

  // Opens the privacy notice, at one of its parts when asked.
  const openPrivacy = (part: string) => {
    handleNav("/privacy");
    if (!part) return;
    const started = Date.now();
    const find = () => {
      const el = document.getElementById(`privacy-${part}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (Date.now() - started < 4000) window.setTimeout(find, 100);
    };
    window.setTimeout(find, 100);
  };

  const learningPillars = [
    {
      title: "Learn",
      tagline: "Active Exploration",
      description:
        "Understand mathematical concepts through interactive lessons, visual representations, and step-by-step thinking.",
      icon: BookOpen,
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      title: "Practice",
      tagline: "Active Problem-Solving",
      description:
        "Solve problems and receive immediate feedback to reinforce mathematical fluency and confidence.",
      icon: CheckCircle2,
      color: "text-teal-600 bg-teal-50 border-teal-100",
    },
    {
      title: "Improve",
      tagline: "Mistake Analysis",
      description:
        "Identify root-cause misconceptions and target practice in areas that need deliberate reinforcement.",
      icon: TrendingUp,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      title: "Master",
      tagline: "Demonstrated Competence",
      description:
        "Build consistent understanding across multiple signals and demonstrate long-term mathematical mastery.",
      icon: Award,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
  ];

  const features = [
    {
      title: "For Grade 7 Learners",
      icon: GraduationCap,
      items: [
        "A starting point set from Rapid Mathematics Assessment results. Learners never see their classification or score.",
        "Lessons in course order with math notation, a number-line tool, videos and short checkpoints",
        "Practice with 7 question types, step-by-step hints, retries and a history of past sessions",
        "An AI tutor that guides with questions and hints, understands Taglish, and has an optional voice mode",
        "Five mastery levels, plus pre-tests and post-tests from the teacher",
      ],
    },
    {
      title: "For Mathematics Teachers",
      icon: Users,
      items: [
        "Classes with a 6-character code, assignments, and early lesson access",
        "RMA results for BOSY and EOSY with a summary, and a coded export without names",
        "Lessons written in the app or imported from a Word or PDF file",
        "Question bank, practice sets, and pre- and post-tests with a comparison of results",
        "A dashboard of who needs attention, and settings for how the AI tutor behaves",
      ],
    },
    {
      title: "For Administrators",
      icon: ShieldCheck,
      items: [
        "Teacher accounts and verification of Mathematics teachers",
        "Data export and account erasure when a person asks for them",
        "Sign-in lockout after repeated failed attempts, session sign-out, and an activity log",
        "Teachers see only their own classes",
      ],
    },
  ];

  const curriculumTerms = [
    {
      term: "Term 1",
      title: "Numbers and Algebraic Expressions",
      status: "Initial Focus",
      statusVariant: "info" as const,
      topics: [
        "Numbers and Number Sense",
        "Set of Integers & Number Line Representation",
        "Operations on Integers (Sign Rules & Properties)",
        "Rational Numbers & Fraction Conversion",
        "Square Roots and Estimation",
      ],
    },
    {
      term: "Term 2",
      title: "Linear Equations and Inequalities",
      status: "Planned",
      statusVariant: "secondary" as const,
      topics: [
        "Algebraic Expressions & Polynomials",
        "Linear Equations in One Variable",
        "Linear Inequalities & Solution Sets",
        "Real-World Algebraic Word Problems",
      ],
    },
    {
      term: "Term 3",
      title: "Geometry and Statistics",
      status: "Planned",
      statusVariant: "secondary" as const,
      topics: [
        "Angles, Polygons, and Convexity",
        "Geometric Construction & Triangles",
        "Data Collection, Frequency Tables, & Histograms",
        "Measures of Central Tendency & Probability",
      ],
    },
  ];

  const studentSteps = [
    { step: "1", title: "Choose a Lesson", desc: "Select a topic from your MATATAG Grade 7 path." },
    { step: "2", title: "Learn the Concept", desc: "Explore concepts with visual, step-by-step models." },
    { step: "3", title: "Solve a Problem", desc: "Apply your thinking to active, varied questions." },
    { step: "4", title: "Receive Feedback", desc: "Get instant validation and identify thinking errors." },
    { step: "5", title: "Practice", desc: "Strengthen skills with adaptive follow-up challenges." },
    { step: "6", title: "Track Progress", desc: "Watch your competency and mastery grow over time." },
  ];

  const teacherHighlights = [
    "Organize lessons aligned with DepEd MATATAG curriculum",
    "Select and attach verified learning resources",
    "Assign differentiated practice activities",
    "Monitor student progress and task completion",
    "Review student mistakes and common misconceptions",
    "Analyze class-wide learning performance and competency gaps",
  ];

  return (
    <div className="flex flex-col">
      {/* HERO: message and picture on the left, sign-in on the right */}
      <section className="bg-gradient-to-br from-white via-[#F7FAFF] to-[#E6EDFC]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] gap-8 lg:gap-9">
            <div className="flex flex-col">
              <span className="self-start inline-flex items-center px-3 py-1 rounded-full bg-tuklas-badge-amber-bg text-[13px] sm:text-[15px] font-semibold">
                <span className="text-[#8A5A0B]">{text.hero.aligned}&nbsp;•&nbsp;</span>
                <span className="text-[#1E3A7B]">{text.hero.subject}</span>
              </span>
              <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold text-tuklas-topbar tracking-tight leading-[1.1]">{text.hero.title}</h1>
              <p className="mt-2.5 text-xl sm:text-2xl font-bold text-tuklas-topbar tracking-tight">{text.hero.subtitle}</p>
              <p className="mt-3 text-[15px] sm:text-[17px] text-slate-800 leading-snug max-w-[600px]">{text.hero.body}</p>

              <div className="mt-6 relative rounded-2xl overflow-hidden shadow-card lg:flex-1 lg:min-h-[348px] lg:max-h-[480px]">
                <picture>
                  <source media="(min-width: 640px)" srcSet="/images/hero-students-home-full.webp" />
                  <img src="/images/hero-students-home.webp" alt={text.hero.pictureAlt} className="w-full h-56 sm:h-auto lg:absolute lg:inset-0 lg:h-full object-cover object-center" />
                </picture>
                <div className="hidden sm:flex flex-col absolute left-2 right-2 bottom-2 min-h-[calc(26%-0.5rem)] lg:min-h-[calc(23%-0.5rem)]">
                  <AdaptiveLoopStrip title={text.loop.title} steps={text.loop.steps} />
                </div>
              </div>
              <div className="sm:hidden mt-3">
                <AdaptiveLoopStrip title={text.loop.title} steps={text.loop.steps} />
              </div>

              <ul className="mt-4 grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3">
                {text.hero.checks.map((c) => (
                  <li key={c} className="flex items-start gap-1.5 bg-white/70 rounded-xl border-[1.5px] border-[#C9D3E8] px-2.5 py-2 text-[13px] xl:text-xs xl:tracking-tight leading-snug font-semibold text-slate-900">
                    <Check aria-hidden="true" className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" strokeWidth={2.6} />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4" id="sign-in">
              {user ? (
                <div className="bg-white rounded-2xl border border-[#C9D3E8] shadow-[0_10px_30px_-12px_rgba(13,28,51,0.25)] p-6 space-y-3">
                  <h2 className="text-2xl font-bold text-tuklas-topbar">{text.auth.welcomeBack}, {user.name}!</h2>
                  <p className="text-sm text-slate-600">{text.auth.signedIn}</p>
                  <button
                    type="button"
                    onClick={() => handleNav(user.role === "TEACHER" ? "/teacher" : user.role === "ADMIN" ? "/admin" : "/student")}
                    className="w-full h-11 rounded-lg bg-tuklas-primary hover:bg-tuklas-primary-hover text-white font-semibold flex items-center justify-center gap-2"
                  >
                    {text.nav.dashboard}
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <AuthModal inline isOpen onClose={() => {}} />
              )}

              <div className="bg-white/80 rounded-2xl border border-[#C9D3E8] px-5 py-4">
                <h2 className="text-[15px] sm:text-base font-bold text-tuklas-topbar flex items-center gap-2">
                  <span aria-hidden="true">🔒</span>
                  {text.privacy.title}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-snug text-slate-700">{text.privacy.body}</p>
                <p className="mt-2 text-[13.5px] text-tuklas-primary">
                  {([["", text.privacy.read], ["minors", text.privacy.guardian], ["rights", text.privacy.rights]] as const).map(([part, label], i) => (
                    <React.Fragment key={label}>
                      {i > 0 && <span aria-hidden="true"> • </span>}
                      <button type="button" onClick={() => openPrivacy(part)} className="hover:underline font-medium">{label}</button>
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-3 border-t border-[#C9D3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13px] text-slate-600">
            <p><strong className="font-semibold text-slate-700">{text.foot.stackLabel}</strong> {text.foot.stack}</p>
            <p>{text.foot.study}</p>
          </div>
        </div>
      </section>

      {/* LEARNING CONCEPT SECTION */}
      <Section
        id="about"
        badge="About Tuklas"
        title="Active, Problem-Based Learning"
        description="Traditional learning often asks students to passively listen. Tuklas AI replaces passive reading with active, step-by-step thinking."
        centered
        className="bg-white"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {learningPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} hoverEffect className="flex flex-col h-full bg-slate-50/40">
                <CardHeader className="pb-2">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-4 ${pillar.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {pillar.tagline}
                  </span>
                  <CardTitle className="text-xl mt-1">{pillar.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <CardDescription className="text-slate-600 text-sm leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>

      {/* FEATURES */}
      <Section
        id="features"
        badge="Features"
        title="What Tuklas AI Does"
        description="Tools for learners, Mathematics teachers and administrators."
        centered
        className="bg-tuklas-canvas border-y border-slate-200/80"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title} className="p-6">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-blue-50 text-tuklas-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="text-lg font-bold text-tuklas-topbar">{f.title}</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {f.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-700 leading-snug">
                      <Check aria-hidden="true" className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" strokeWidth={2.6} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </Section>

      {/* STUDENT EXPERIENCE PREVIEW */}
      <Section
        id="how-it-works"
        badge="How It Works"
        title="The Tuklas Learning Journey"
        description="Every topic guides students through a structured progression from first conceptual intuition to verified mastery."
        centered
        className="bg-white"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {studentSteps.map((step, idx) => (
            <div
              key={step.step}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                  {idx < studentSteps.length - 1 && (
                    <span className="hidden lg:block text-slate-300 font-bold">→</span>
                  )}
                </div>
                <h3 className="font-semibold text-sm text-slate-900 mb-1">{step.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-slate-500 mt-6">
          * The flow a student follows through each lesson.
        </p>
      </Section>

      {/* CURRICULUM PREVIEW */}
      <Section
        id="curriculum"
        badge="Curriculum Structure Preview"
        title="Mathematics — Grade 7 (MATATAG)"
        description="Our initial scope focuses on Term 1, engineered with an extensible hierarchy to expand to all terms and subsequent grade levels."
        className="bg-tuklas-canvas border-y border-slate-200/80"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {curriculumTerms.map((term) => (
            <Card key={term.term} className="border-slate-200 flex flex-col justify-between">
              <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {term.term}
                  </span>
                  <Badge variant={term.statusVariant}>{term.status}</Badge>
                </div>
                <CardTitle className="text-lg text-slate-900">{term.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 flex-1">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  Key Planned Topics:
                </p>
                <ul className="space-y-2.5">
                  {term.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Badge variant="outline" className="text-slate-500 border-slate-200">
            Term 1 is available now; Terms 2 and 3 are planned.
          </Badge>
        </div>
      </Section>

      {/* TEACHER EXPERIENCE PREVIEW */}
      <Section
        id="for-teachers"
        badge="Educator Platform"
        title="Designed for Teachers & Classrooms"
        description="Tuklas AI will empower mathematics teachers with deep visibility into student comprehension and diagnostic misconception insights."
        tone="dark"
        className="bg-tuklas-topbar text-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Transform classroom insights with granular mistake analysis.
            </h3>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              Teachers can use Tuklas AI to:
            </p>
            <ul className="space-y-3 pt-2">
              {teacherHighlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-teal-900/80 text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <Button
                variant="accent"
                onClick={() => handleNav("/teacher")}
                className="gap-2"
              >
                <span>Open Teacher Dashboard</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Teacher Blueprint Preview Mock Card */}
          <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-400" />
                <span className="font-semibold text-white text-sm">Classroom Analytics Preview</span>
              </div>
              <Badge variant="warning" className="text-[10px]">
                Illustration
              </Badge>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60">
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Class Mastery: Grade 7 - Sampaguita</span>
                  <span className="text-teal-400 font-semibold">Sample data</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div className="bg-teal-500 h-2 rounded-full w-2/3" />
                </div>
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-slate-300">Top Misconception Alert</span>
                  <span className="text-amber-400 text-[10px]">Sign Rule Confusion</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Detects when students multiply magnitudes correctly but misapply negative × negative sign conventions.
                </p>
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
                <div>
                  <span className="font-medium text-slate-300">Mathisipan Video Alignment</span>
                  <p className="text-slate-400 text-[11px]">Attach curated educational clips with original practice</p>
                </div>
                <Badge variant="outline" className="text-slate-400 border-slate-600">
                  Available
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* FINAL CALL TO ACTION */}
      <section className="py-14 sm:py-16 bg-tuklas-canvas border-t border-slate-200/80 text-center">
        <Container>
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Ready to explore Tuklas AI?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Explore the student, teacher, and administrator experiences.
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={() => handleNav("/student")}>
                Student View
              </Button>
              <Button variant="outline" onClick={() => handleNav("/teacher")}>
                Teacher View
              </Button>
              <Button variant="ghost" onClick={() => handleNav("/admin")}>
                Admin View
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
