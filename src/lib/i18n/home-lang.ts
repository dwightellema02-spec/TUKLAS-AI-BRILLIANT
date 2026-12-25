import { useSyncExternalStore } from "react";

/**
 * Language of the public home page (PH / EN switch in the top bar). Kept on this device only.
 * It changes the wording of the home page and its sign-in card; lessons and dashboards stay in English,
 * because Grade 7 Mathematics is taught in English and the tutor already answers in Taglish.
 */
export type HomeLang = "en" | "fil";

const KEY = "tuklas_home_lang";
const listeners = new Set<() => void>();

function read(): HomeLang {
  try {
    return window.localStorage.getItem(KEY) === "fil" ? "fil" : "en";
  } catch {
    return "en";
  }
}

let current: HomeLang = typeof window === "undefined" ? "en" : read();

export function setHomeLang(lang: HomeLang) {
  current = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable: the choice lasts until the page is closed */
  }
  listeners.forEach((l) => l());
}

export function useHomeLang(): HomeLang {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => current,
    () => "en"
  );
}

const en = {
  nav: {
    home: "Home",
    about: "About Tuklas",
    features: "Features",
    how: "How It Works",
    matatag: "DepEd MATATAG",
    privacy: "Research & Privacy",
    register: "Register / Create Account",
    signIn: "Sign In",
    dashboard: "Go to my dashboard",
  },
  hero: {
    aligned: "DepEd MATATAG Aligned",
    subject: "Grade 7 Mathematics",
    title: "Discover. Learn. Grow.",
    subtitle: "Tuklas AI: Personalized Mathematics for Grade 7",
    body: "An adaptive, AI-guided learning platform designed for Filipino Grade 7 learners. Guided by the DepEd MATATAG curriculum, powered by RMA Phase 52 diagnostics, and assisted by friendly step-by-step AI tutoring.",
    pictureAlt: "Two Grade 7 learners in school uniform in front of their school",
    checks: [
      "RMA Phase 52 Diagnostic Starting Point",
      "Step-by-Step AI Tutor (English & Taglish)",
      "7 Question Types & Mistake Analyzer",
      "RA 10173 Data Privacy Controls",
    ],
  },
  loop: {
    title: "The Adaptive Loop:",
    steps: ["Learn", "Think", "Answer", "Feedback", "Understand the Mistake", "Next Step"],
  },
  auth: {
    welcome: "Welcome to Tuklas AI",
    signInTab: "Sign In",
    registerTab: "Register / Create Account",
    roleLabel: "I am a",
    learner: "Learner",
    teacher: "Mathematics Teacher",
    admin: "Administrator",
    name: "Full Name",
    email: "Email Address",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    remember: "Remember my email",
    forgot: "Forgot Password?",
    forgotHelp:
      "Your school resets passwords. Ask your Mathematics teacher to tell the school administrator, who can set a new password for you.",
    submitSignIn: "Sign In to Tuklas",
    submitRegister: "Create Account",
    working: "Processing...",
    studentOnly: "New accounts are for Grade 7 learners.",
    staffRegister:
      "Teacher and administrator accounts are created by the school administrator. Once yours is ready, use the Sign In tab.",
    privacyA: "I have read the",
    privacyLink: "privacy notice",
    privacyB:
      "and I understand how my information is used. (If you are under 18, ask your parent or guardian first.)",
    codeLabel: "Joining a class? Enter your 6-character class code",
    codePlaceholder: "Enter class code (e.g., K7M2QX)",
    codeButton: "Join Class",
    codeShort: "A class code has 6 letters and numbers. Check it with your teacher.",
    codeSaved: "is saved. Create your account or sign in, then press Join on your dashboard.",
    welcomeBack: "Welcome back",
    signedIn: "You are signed in.",
  },
  privacy: {
    title: "Security & Privacy Notice (RA 10173)",
    body: "Tuklas is built to follow the Philippine Data Privacy Act of 2012 (RA 10173). Research exports use coded learner IDs, not names. Teachers can record guardian consent for each learner.",
    read: "Read our Privacy Notice",
    guardian: "Guardian Consent",
    rights: "Your Rights",
  },
  about: {
    badge: "About Tuklas",
    title: "Practice That Fits Each Learner",
    text: "Tuklas is an adaptive learning app for Grade 7 Mathematics. It looks at how a learner answers, then picks the next step.",
    cards: [
      { title: "Learn", text: "Step-by-step lessons with math notation, a number line tool, videos and quick checks." },
      { title: "Practice", text: "Questions that get easier or harder to fit the learner, with hints and another try." },
      { title: "Improve", text: "The Mistake Analyzer names the kind of mistake, such as a sign error, and says what to review." },
      { title: "Master", text: "Each skill moves through five levels, from Not Started to Mastered." },
    ],
  },
  features: {
    badge: "Features",
    title: "What Tuklas AI Does",
    text: "Tools for learners, Mathematics teachers and administrators.",
    groups: [
      {
        title: "For Grade 7 Learners",
        items: [
          "A starting point set from Rapid Mathematics Assessment results. Learners never see their classification or score.",
          "Lessons in course order with math notation, a number line tool, videos and short checkpoints",
          "Practice with 7 question types, step-by-step hints, retries and a history of past sessions",
          "An AI tutor that guides with questions and hints, understands Taglish, and has an optional voice mode",
          "Five mastery levels, plus pre-tests and post-tests from the teacher",
        ],
      },
      {
        title: "For Mathematics Teachers",
        items: [
          "Classes with a 6-character code, assignments, and early lesson access",
          "RMA results for BOSY and EOSY with a summary, and a coded export without names",
          "Lessons written in the app or imported from a Word or PDF file",
          "Question bank, practice sets, and pre-tests and post-tests with a comparison of results",
          "A dashboard of who needs attention, and settings for how the AI tutor behaves",
        ],
      },
      {
        title: "For Administrators",
        items: [
          "Teacher accounts and verification of Mathematics teachers",
          "Data export and account erasure when a person asks for them",
          "Sign-in lockout after repeated failed attempts, sign-out from all devices, and an activity log",
          "Teachers see only their own classes",
        ],
      },
    ],
  },
  how: {
    badge: "How It Works",
    title: "The Adaptive Loop",
    text: "Every lesson and practice set follows the same six steps.",
    steps: [
      "Open a lesson. Read a short part or watch a video.",
      "Read the question and plan how to solve it.",
      "Answer in the app. All seven question types are checked right away.",
      "See if the answer is right. Ask for a hint or try again.",
      "Find out what kind of mistake it was and what to review.",
      "Get an easier, similar or harder set, or go back to an earlier skill.",
    ],
    rulesTitle: "How the next step is chosen",
    rulesText: "Fixed rules choose the next step, so teachers can check them. The AI gives the hints and the explanations.",
    whenHead: "What the answers show",
    thenHead: "Next step",
    rules: [
      ["An earlier skill is weak", "Review that skill first"],
      ["Below 60% right, with a concept or sign mistake", "Guided review"],
      ["Below 60% right", "Easier practice"],
      ["60% to 84% right", "Practice at the same level"],
      ["85% or more right", "Harder practice"],
    ],
    start: "With fewer than 3 answers on a skill, the starting level comes from the learner's RMA result. Teachers can change any recommendation.",
  },
  course: {
    badge: "DepEd MATATAG",
    title: "What the Course Covers",
    text: "The lessons follow the DepEd MATATAG curriculum for Grade 7 Mathematics. These units are in the app now.",
    lessons: (n: number) => (n === 1 ? "1 lesson" : `${n} lessons`),
    loading: "Loading the units...",
    failed: "The units could not be loaded. Please try again later.",
  },
  safety: {
    badge: "Research & Privacy",
    title: "How Learner Data Is Protected",
    points: [
      "Research files use a code in place of each learner's name, unless a teacher turns names on.",
      "Teachers see only the learners in their own classes.",
      "An account is locked for a while after too many wrong passwords.",
      "Guardian consent can be recorded for each learner, and important actions are written in an activity log.",
    ],
  },
  start: {
    title: "Ready to start?",
    text: "Sign in, or create an account for a Grade 7 learner.",
  },
  foot: {
    stackLabel: "Technology Stack:",
    stack: "React • Tailwind CSS • Node/Express • PostgreSQL (Prisma) • Google Gemini AI or built-in tutor",
    study: "Grade 7 Mathematics Study • National Capital Region",
  },
};

export type HomeText = typeof en;

const fil: HomeText = {
  nav: {
    home: "Home",
    about: "Tungkol sa Tuklas",
    features: "Mga Tampok",
    how: "Paano Gumagana",
    matatag: "DepEd MATATAG",
    privacy: "Privacy",
    register: "Gumawa ng Account",
    signIn: "Mag-sign In",
    dashboard: "Pumunta sa dashboard ko",
  },
  hero: {
    aligned: "Nakaayon sa DepEd MATATAG",
    subject: "Grade 7 Mathematics",
    title: "Tumuklas. Matuto. Umunlad.",
    subtitle: "Tuklas AI: Mathematics na Akma sa Bawat Grade 7",
    body: "Isang learning platform na umaangkop sa bawat mag-aaral at ginagabayan ng AI, para sa mga Pilipinong nasa Grade 7. Sumusunod ito sa DepEd MATATAG curriculum, nagsisimula sa resulta ng RMA Phase 52, at may AI tutor na gumagabay nang paisa-isang hakbang.",
    pictureAlt: "Dalawang mag-aaral ng Grade 7 na naka-uniporme sa harap ng kanilang paaralan",
    checks: [
      "Panimulang Antas mula sa RMA Phase 52",
      "AI Tutor na Gumagabay (English at Taglish)",
      "7 Uri ng Tanong at Mistake Analyzer",
      "Mga Kontrol sa Data Privacy (RA 10173)",
    ],
  },
  loop: {
    title: "Ang Adaptive Loop:",
    steps: ["Matuto", "Mag-isip", "Sumagot", "Feedback", "Unawain ang Mali", "Susunod na Hakbang"],
  },
  auth: {
    welcome: "Maligayang Pagdating sa Tuklas AI",
    signInTab: "Mag-sign In",
    registerTab: "Gumawa ng Account",
    roleLabel: "Ako ay",
    learner: "Mag-aaral",
    teacher: "Guro sa Math",
    admin: "Administrator",
    name: "Buong Pangalan",
    email: "Email Address",
    password: "Password",
    showPassword: "Ipakita ang password",
    hidePassword: "Itago ang password",
    remember: "Tandaan ang email ko",
    forgot: "Nakalimutan ang password?",
    forgotHelp:
      "Ang paaralan ang nagpapalit ng password. Sabihin sa iyong guro sa Mathematics para maipaalam sa administrator ng paaralan, na maaaring magbigay ng bagong password.",
    submitSignIn: "Mag-sign In sa Tuklas",
    submitRegister: "Gumawa ng Account",
    working: "Sandali lang...",
    studentOnly: "Para sa mga mag-aaral ng Grade 7 ang mga bagong account.",
    staffRegister:
      "Ang administrator ng paaralan ang gumagawa ng account ng guro at administrator. Kapag handa na ang iyong account, gamitin ang Mag-sign In.",
    privacyA: "Nabasa ko ang",
    privacyLink: "privacy notice",
    privacyB:
      "at naiintindihan ko kung paano ginagamit ang aking impormasyon. (Kung wala ka pang 18, magpaalam muna sa iyong magulang o guardian.)",
    codeLabel: "Sasali sa klase? Ilagay ang 6-character na class code",
    codePlaceholder: "Class code (hal., K7M2QX)",
    codeButton: "Sumali",
    codeShort: "May 6 na letra at numero ang class code. Itanong ito sa iyong guro.",
    codeSaved: "ay naitabi na. Gumawa ng account o mag-sign in, tapos pindutin ang Join sa iyong dashboard.",
    welcomeBack: "Maligayang pagbabalik",
    signedIn: "Naka-sign in ka na.",
  },
  privacy: {
    title: "Paunawa sa Seguridad at Privacy (RA 10173)",
    body: "Ginawa ang Tuklas para sumunod sa Data Privacy Act of 2012 (RA 10173) ng Pilipinas. Learner ID na naka-code, hindi pangalan, ang nasa research export. Maaaring itala ng guro ang pahintulot ng guardian.",
    read: "Basahin ang Privacy Notice",
    guardian: "Pahintulot ng Guardian",
    rights: "Mga Karapatan Mo",
  },
  about: {
    badge: "Tungkol sa Tuklas",
    title: "Pagsasanay na Akma sa Bawat Mag-aaral",
    text: "Ang Tuklas ay isang adaptive learning app para sa Grade 7 Mathematics. Tinitingnan nito kung paano sumagot ang mag-aaral, saka pinipili ang susunod na hakbang.",
    cards: [
      { title: "Matuto", text: "Mga araling paisa-isang hakbang, may math notation, number line, mga video at maiikling pagsusulit." },
      { title: "Magsanay", text: "Mga tanong na pinadadali o pinahihirap para umakma sa mag-aaral, may hint at puwedeng sumubok muli." },
      { title: "Humusay", text: "Sinasabi ng Mistake Analyzer kung anong uri ng mali ang nagawa, gaya ng sign error, at kung ano ang babalikan." },
      { title: "Maging Bihasa", text: "May limang antas ang bawat kasanayan, mula Not Started hanggang Mastered." },
    ],
  },
  features: {
    badge: "Mga Tampok",
    title: "Ano ang Nagagawa ng Tuklas AI",
    text: "Para sa mga mag-aaral, guro sa Mathematics at administrator.",
    groups: [
      {
        title: "Para sa Mag-aaral ng Grade 7",
        items: [
          "Panimulang antas mula sa resulta ng Rapid Mathematics Assessment. Hindi kailanman nakikita ng mag-aaral ang kanyang classification o score.",
          "Mga araling sunod-sunod, may math notation, number line, mga video at maiikling checkpoint",
          "Pagsasanay na may 7 uri ng tanong, paisa-isang hint, muling pagsubok at tala ng mga nakaraang sesyon",
          "AI tutor na gumagabay gamit ang mga tanong at hint, nakakaintindi ng Taglish, at may voice mode na puwedeng buksan",
          "Limang antas ng mastery, at mga pre-test at post-test mula sa guro",
        ],
      },
      {
        title: "Para sa mga Guro sa Mathematics",
        items: [
          "Mga klase na may 6-character code, mga assignment, at maagang pagbubukas ng aralin",
          "Resulta ng RMA para sa BOSY at EOSY na may buod, at export na may code at walang pangalan",
          "Mga araling isinulat sa app o kinuha mula sa Word o PDF file",
          "Question bank, mga practice set, at pre-test at post-test na may paghahambing ng resulta",
          "Dashboard ng mga nangangailangan ng tulong, at mga setting ng AI tutor",
        ],
      },
      {
        title: "Para sa mga Administrator",
        items: [
          "Paggawa ng account ng guro at pag-verify ng mga guro sa Mathematics",
          "Pag-export ng data at pagbura ng account kapag hiniling",
          "Pansamantalang pag-lock ng account matapos ang paulit-ulit na maling password, pag-sign out sa lahat ng device, at activity log",
          "Sariling mga klase lang ang nakikita ng guro",
        ],
      },
    ],
  },
  how: {
    badge: "Paano Gumagana",
    title: "Ang Adaptive Loop",
    text: "Anim na hakbang ang sinusunod ng bawat aralin at practice set.",
    steps: [
      "Buksan ang aralin. Basahin ang maikling bahagi o manood ng video.",
      "Basahin ang tanong at pag-isipan kung paano ito sasagutin.",
      "Sumagot sa app. Agad na tsinetsek ang lahat ng pitong uri ng tanong.",
      "Alamin kung tama ang sagot. Puwedeng humingi ng hint o sumubok muli.",
      "Alamin kung anong uri ng mali ang nagawa at kung ano ang babalikan.",
      "Kumuha ng mas madali, katulad o mas mahirap na set, o balikan ang naunang kasanayan.",
    ],
    rulesTitle: "Paano pinipili ang susunod na hakbang",
    rulesText: "May nakatakdang mga tuntunin sa pagpili, kaya masusuri ito ng guro. Ang AI ang nagbibigay ng mga hint at paliwanag.",
    whenHead: "Ang ipinapakita ng mga sagot",
    thenHead: "Susunod na hakbang",
    rules: [
      ["Mahina ang isang naunang kasanayan", "Balikan muna ang kasanayang iyon"],
      ["Mababa sa 60% ang tama, at may mali sa konsepto o sign", "Balik-aral na may gabay"],
      ["Mababa sa 60% ang tama", "Mas madaling pagsasanay"],
      ["60% hanggang 84% ang tama", "Pagsasanay sa parehong antas"],
      ["85% pataas ang tama", "Mas mahirap na pagsasanay"],
    ],
    start: "Kapag kulang sa 3 ang sagot sa isang kasanayan, sa resulta ng RMA ng mag-aaral kinukuha ang panimulang antas. Puwedeng baguhin ng guro ang anumang rekomendasyon.",
  },
  course: {
    badge: "DepEd MATATAG",
    title: "Ang Nilalaman ng Kurso",
    text: "Sumusunod ang mga aralin sa DepEd MATATAG curriculum para sa Grade 7 Mathematics. Ito ang mga yunit na nasa app ngayon.",
    lessons: (n: number) => `${n} aralin`,
    loading: "Kinukuha ang mga yunit...",
    failed: "Hindi nakuha ang mga yunit. Subukan muli mamaya.",
  },
  safety: {
    badge: "Research at Privacy",
    title: "Paano Pinoprotektahan ang Data ng Mag-aaral",
    points: [
      "Code ang nasa mga research file kapalit ng pangalan ng mag-aaral, maliban kung piliin ng guro na isama ang mga pangalan.",
      "Mga mag-aaral lang sa sariling klase ang nakikita ng guro.",
      "Pansamantalang nala-lock ang account kapag maraming beses na mali ang password.",
      "Maaaring itala ang pahintulot ng guardian para sa bawat mag-aaral, at nakasulat sa activity log ang mahahalagang gawain.",
    ],
  },
  start: {
    title: "Handa ka na ba?",
    text: "Mag-sign in, o gumawa ng account para sa mag-aaral ng Grade 7.",
  },
  foot: {
    stackLabel: "Teknolohiya:",
    stack: "React • Tailwind CSS • Node/Express • PostgreSQL (Prisma) • Google Gemini AI o built-in tutor",
    study: "Pag-aaral sa Grade 7 Mathematics • National Capital Region",
  },
};

const TEXT: Record<HomeLang, HomeText> = { en, fil };

export function useHomeText(): HomeText {
  return TEXT[useHomeLang()];
}

/** English wording, for the parts of the app that are not translated. */
export const homeTextEn: HomeText = en;
