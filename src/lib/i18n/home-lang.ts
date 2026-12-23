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
