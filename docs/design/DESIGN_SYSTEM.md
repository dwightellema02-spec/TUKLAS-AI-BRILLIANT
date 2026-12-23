# Tuklas AI — Visual Design System & Asset Guide

> **For Claude / AI Coding Agents:** Follow this specification strictly when restyling the existing Tuklas AI React + Tailwind CSS app. **Never modify or break existing backend API calls, Prisma schemas, authentication flows, routing logic, or state management**—only update the UI layer, layout shells, components, and Tailwind styling.

---

## 1. Brand Identity & Exact Taglines

- **App Name:** `Tuklas` (full title: `Tuklas AI: Personalized Mathematics for Grade 7`)
- **Logo Component:** `src/components/TuklasLogo.tsx` (open book + glowing yellow star + sparkles SVG)
  - Learner / Home subtitle: `Learn • Practice • Excel`
  - Teacher topbar subtitle: `Teacher Portal • Grade 7`
- **Primary Taglines (use verbatim):**
  - Home Page Headline: `Discover. Learn. Grow.`
  - Home Page Badge: `DepEd MATATAG Aligned • Grade 7 Mathematics`
  - Learner Sidebar Bottom Script: `Mathematics for a Brighter Future`
  - Learner Dashboard Bottom-Right Accent: `Believe. Learn. Achieve.`
  - Adaptive Loop Sequence: `LEARN → THINK → ANSWER → FEEDBACK → UNDERSTAND THE MISTAKE → NEXT STEP`

---

## 2. Exact Color Palette (Sampled from Mockups)

| Token | Hex | Usage |
|---|---|---|
| Topbar Navy | `#0D1C33` | Home navbar, Teacher navbar, Mobile topbar |
| Sidebar Navy | `#122649` | Learner desktop left sidebar (`w-[225px]`) |
| Dark Navy Button | `#001756` | "Continue Learning →", "Join", "Chat Now →" buttons |
| Primary CTA Blue | `#1B4DAA` | "Sign In to Tuklas →", "Submit Answer", "Start Assessment", progress ring stroke |
| Bright Accent Blue | `#1569F3` | "In Progress" lesson card outline & badge, active links |
| Sidebar Active Pill | `linear-gradient(90deg, #1E5BC6 0%, #4A80D4 100%)` | Active navigation item pill in Learner sidebar |
| Page Canvas | `#EEF1FE` (or `#F4F7FC`) | Soft cool blue-tinted page background behind white cards |
| Card Surface | `#FFFFFF` | All dashboard, lesson, practice, and table cards (`rounded-2xl border border-slate-200/80 shadow-card`) |
| DepEd Badge Amber | `#FFEDC0` (text `#7C4A03`) | "DepEd MATATAG Aligned • Grade 7 Mathematics" pill |
| Brand Gold | `#FACC15` | Logo star & curved highlight swoosh under taglines |

### Five-Tier Mastery Colors (Consistent Across Learner & Teacher Screens)
- **Mastered (≥85%) / Highly Proficient:** `#16A34A` (soft bg `#DCFCE7`, text `#15803D`)
- **Proficient (75–84%):** `#0D9488` (soft bg `#CCFBF1`, text `#0F766E`)
- **Developing (60–74%) / Nearly Proficient:** `#D97706` (soft bg `#FEF3C7`, text `#B45309`)
- **Learning (<60%) / Low Proficient:** `#EA580C` (soft bg `#FFEDD5`, text `#C2410C`)
- **Not Started / Not Proficient:** `#94A3B8` (or `#EF4444` red dot for RMA "Not Proficient")

---

## 3. Typography

Load Google Fonts in `index.html`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
```
- **UI & Headings:** `Plus Jakarta Sans` (extrabold `800` for hero titles, bold `700` for card headers, medium `500` for body/labels)
- **Script / Accent Taglines:** `Caveat` (for *"Mathematics for a Brighter Future"* and *"Believe. Learn. Achieve."*)

---

## 4. Extracted Image Assets (`public/images/`)

**Always render these exact image files—never replace them with AI-drawn SVGs or emoji placeholders.**

| Filename | Where to Use It |
|---|---|
| `/images/hero-students-home.png` | **Home & Sign-In Page** left hero illustration card (overlay the Adaptive Loop white pill bar cleanly at the bottom of the card container) |
| `/images/banner-welcome-dashboard.png` | **Learner Dashboard (Desktop)** exact full-width welcome banner (or use `/images/banner-students-right.png` if displaying dynamic student names on the left) |
| `/images/banner-students-right.png` | **Learner Dashboard (Desktop)** right-side 2 students illustration when rendering dynamic `"Welcome to Tuklas!"` / `"Welcome back, {name}!"` HTML text on the left |
| `/images/banner-students-mobile-right.png` | **Learner Dashboard (Mobile)** right-side 2 students illustration inside the blue gradient mobile welcome card |
| `/images/tuklas-ai-robot.png` | **AI Tutor Mascot** — transparent PNG for "Need Help? Ask Tuklas AI Tutor!", Lesson AI Tutor header/avatar, Mastery Coach card, and Mobile floating AI Tutor button |
| `/images/where-you-start-clipboard.png` | **Where You Start (RMA Phase 52)** card illustration (transparent PNG) |
| `/images/join-class-illustration.png` | **Join a Class** card classroom illustration (transparent PNG) |
| `/images/sidebar-school-bg.png` | **Learner Desktop Sidebar** pinned to the bottom of the `#122649` sidebar (`w-full object-cover`) |
| `/images/believe-learn-achieve.png` | **Learner Dashboard (Desktop)** bottom-right decorative motivational card |

---

## 5. Layout Shells

### A. Home & Sign-In Page
- Full-width `#0D1C33` top navbar (`h-16`): `TuklasLogo` (`horizontal`) on left, nav links center, `PH / EN` toggle + outlined `Register / Create Account` + solid blue `Sign In` on right.
- Two-column main grid (`max-w-7xl mx-auto`): Left 7 cols (DepEd badge, `Discover. Learn. Grow.`, subtitle, hero student image card with Adaptive Loop pill, 4 feature checkmark cards); Right 5 cols (white Sign-In / Register card with role selector tabs, Class Code join box, and RA 10173 Security & Privacy Notice card).

### B. Learner Shell (Desktop + Mobile Responsive)
- **Desktop (`lg:` and up):** Fixed left `#122649` sidebar (`w-[225px]`) with `TuklasLogo` (`stacked`) at top, nav items (`Dashboard`, `My Classes`, `Learning Path`, `Practice Sets`, `Assessments`, `My Progress`, `AI Tutor`) with blue gradient pill for active route, and `/images/sidebar-school-bg.png` anchored at the bottom. Top bar has search input on left, notification bell with red badge + user initials avatar (`DE`) + name & grade on right.
- **Mobile (`< lg`):** `#0D1C33` top header with hamburger menu, `TuklasLogo` (`horizontal`), search icon, bell, and avatar. Fixed bottom tab bar with 5 tabs (`Dashboard`, `Learning Path`, `Practice`, `Mastery`, `Assessments`) plus floating blue `"Need Help? Ask Tuklas AI Tutor"` pill with `/images/tuklas-ai-robot.png`.

### C. Teacher Shell
- No left sidebar—uses a full-width `#0D1C33` top navbar with `TuklasLogo` (`horizontal`, `subtitle="Teacher Portal • Grade 7"`), horizontal nav tabs (`Dashboard`, `Students`, `Classes`, `Lessons`, `Practice Sets`, `Assessments`, `Research Analytics`, `AI Settings`) with rounded blue active pill, notification bell, and verified teacher profile badge.
