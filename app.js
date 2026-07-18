const storeKey = "careeros-full-builder";
const lastActiveKey = "careeros-last-active";
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// The saved CV stays exactly as the user left it across page loads - but if a
// full day passes with no activity at all, it's treated as stale and wiped so
// the next visit starts a brand-new resume. Every save (see saveCv) resets
// this clock, so actively working on it never triggers the reset.
const lastActive = Number(localStorage.getItem(lastActiveKey) || 0);
if (!lastActive || Date.now() - lastActive > ONE_DAY_MS) {
  localStorage.removeItem(storeKey);
}
localStorage.setItem(lastActiveKey, String(Date.now()));

const state = {
  lang: localStorage.getItem("careeros-lang") || "ar",
  theme: localStorage.getItem("careeros-theme") || "light",
  page: "home",
  view: "grid",
  cv: loadCv()
};

const ui = {
  ar: {
    dir: "rtl",
    nav: {
      home: "الرئيسية", builder: "إنشاء السيرة", templates: "القوالب", preview: "المعاينة",
      analysis: "التحليل", dashboard: "لوحة التحكم"
    },
    home: {
      kicker: "مجاني بالكامل، بدون اشتراكات",
      title: "CareerCraft",
      text: "منصة عملية لإنشاء سيرة ذاتية كاملة: قوالب، خطوط، ألوان، لغات، ملصقات تواصل، تحليل ATS، ومعاينة مباشرة بدون رفع ملفات أو سحب عناصر.",
      cta: "ابدأ إنشاء CV", templates: "عرض القوالب",
      features: ["محرر كامل مجاني بالكامل", "قالب CV احترافي أنيق", "ألوان وخطوط متعددة", "تحليل ATS واقتراحات", "قص صور ذكي بالوجه", "طباعة وحفظ PDF من المتصفح"]
    },
    builder: {
      title: "إنشاء سيرة ذاتية كاملة",
      subtitle: "املأ البيانات، اختر الشكل، وشاهد النتيجة مباشرة.",
      personal: "المعلومات الشخصية", style: "التصميم", sections: "الأقسام",
      name: "الاسم الكامل", role: "المسمى الوظيفي", summary: "نبذة", phone: "الهاتف",
      email: "البريد", location: "العنوان", website: "الرابط", template: "القالب",
      accent: "لون السيرة", textColor: "لون النص", font: "الخط", cvLang: "لغة السيرة", sticker: "شكل ملصقات التواصل",
      photo: "الصورة الشخصية", removePhoto: "إزالة الصورة", specialty: "التخصص / الكلية",
      noSpecialty: "بدون تخصص محدد", otherSpecialty: "أخرى (اذكر تخصصك)", specialtyCustomLabel: "اكتب تخصصك",
      photoFrame: "شكل إطار الصورة", customColor: "لون مخصص", photoSize: "حجم الصورة",
      social: "التواصل الاجتماعي",
      socialPlaceholders: { facebook: "اسم المستخدم أو رابط الصفحة", instagram: "اسم المستخدم", telegram: "اسم المستخدم", github: "اسم المستخدم" },
      gender: "الجنس", genderNone: "بدون تحديد", genderMale: "ذكر", genderFemale: "أنثى", age: "العمر",
      degree: "نوع الدراسة",
      degreeLevels: { none: "بدون تحديد", diploma: "دبلوم", bachelor: "بكلوريوس", master: "ماجستير", doctorate: "دكتوراة" },
      frameNames: { circle: "دائري", rounded: "مربع بحواف ناعمة", square: "مربع", hex: "سداسي", badge: "شعار (Badge)", polaroid: "بولارويد" },
      add: "إضافة", clear: "تفريغ", save: "حفظ", preview: "معاينة", print: "تحميل PDF",
      placeholders: {
        name: "مثال: علي البياتي", role: "مثال: Frontend Engineer",
        summary: "اكتب ملخصاً مهنياً قصيراً وقوياً", phone: "+964 770 000 0000",
        email: "you@email.com", location: "Baghdad, Iraq", website: "linkedin.com/in/you",
        specialtyCustom: "مثال: مهندس صوت، مصمم جرافيك...", age: "مثال: 28"
      },
      sectionNames: {
        education: "التعليم", experience: "الخبرات", skills: "المهارات", projects: "المشاريع",
        courses: "الدورات", certificates: "الشهادات", languages: "اللغات", hobbies: "الهوايات", references: "المراجع"
      }
    },
    labels: {
      title: "العنوان", place: "المكان", date: "التاريخ", description: "الوصف", level: "المستوى",
      remove: "حذف", use: "استخدام", favorite: "مفضل", search: "بحث", filter: "تصفية", score: "النتيجة",
      suggestions: "الاقتراحات", projectLink: "رابط المشروع", viewProject: "عرض المشروع"
    },
    templates: {
      title: "قالب احترافي", text: "قالب كلاسيكي أنيق يعمل مباشرة مع بيانات السيرة، مع تحكم كامل بالألوان والخطوط والصورة."
    },
    analysis: {
      title: "تحليل السيرة", complete: "اكتمال البيانات", ats: "ATS Score",
      suggestions: ["أضف أرقاماً للإنجازات.", "اجعل النبذة بين 3 و4 أسطر.", "أضف كلمات مفتاحية من إعلان الوظيفة.", "رتّب الخبرات من الأحدث إلى الأقدم."]
    },
    dashboard: {
      title: "لوحة التحكم", welcome: "مرحباً بك في CareerCraft - مجاني بالكامل",
      cards: ["القوالب المتاحة", "الخطوط المتاحة", "ألوان جاهزة", "أقسام مكتملة"]
    },
    footer: "© 2026 CareerCraft. جميع الحقوق محفوظة."
  },
  en: {
    dir: "ltr",
    nav: {
      home: "Home", builder: "Create CV", templates: "Templates", preview: "Preview",
      analysis: "Analysis", dashboard: "Dashboard"
    },
    home: {
      kicker: "Completely free, no subscriptions",
      title: "CareerCraft",
      text: "A practical CV builder with templates, fonts, colors, languages, contact badges, ATS analysis, and live preview. No file upload or drag workflow required.",
      cta: "Start CV", templates: "View Templates",
      features: ["Fully free editor, no limits", "Elegant professional CV template", "Many colors and fonts", "ATS analysis and suggestions", "Smart face-aware photo cropping", "Print or save PDF from browser"]
    },
    builder: {
      title: "Create a Complete CV",
      subtitle: "Fill the data, choose the style, and preview everything live.",
      personal: "Personal Information", style: "Design", sections: "Sections",
      name: "Full Name", role: "Job Title", summary: "Summary", phone: "Phone",
      email: "Email", location: "Address", website: "Link", template: "Template",
      accent: "CV Color", textColor: "Text Color", font: "Font", cvLang: "CV Language", sticker: "Contact Badge Style",
      photo: "Profile Photo", removePhoto: "Remove Photo", specialty: "Specialty / College",
      noSpecialty: "No specific specialty", otherSpecialty: "Other (type your specialty)", specialtyCustomLabel: "Your specialty",
      photoFrame: "Photo Frame Shape", customColor: "Custom Color", photoSize: "Photo Size",
      social: "Social Media",
      socialPlaceholders: { facebook: "Username or page link", instagram: "Username", telegram: "Username", github: "Username" },
      gender: "Gender", genderNone: "Prefer not to say", genderMale: "Male", genderFemale: "Female", age: "Age",
      degree: "Degree / Qualification",
      degreeLevels: { none: "Not specified", diploma: "Diploma", bachelor: "Bachelor's", master: "Master's", doctorate: "Doctorate (PhD)" },
      frameNames: { circle: "Circle", rounded: "Rounded Square", square: "Square", hex: "Hexagon", badge: "Badge", polaroid: "Polaroid" },
      add: "Add", clear: "Clear", save: "Save", preview: "Preview", print: "Download PDF",
      placeholders: {
        name: "Example: Ali Al-Bayati", role: "Example: Frontend Engineer",
        summary: "Write a short and strong professional summary", phone: "+964 770 000 0000",
        email: "you@email.com", location: "Baghdad, Iraq", website: "linkedin.com/in/you",
        specialtyCustom: "e.g. Sound Engineer, Graphic Designer...", age: "e.g. 28"
      },
      sectionNames: {
        education: "Education", experience: "Experience", skills: "Skills", projects: "Projects",
        courses: "Courses", certificates: "Certificates", languages: "Languages", hobbies: "Hobbies", references: "References"
      }
    },
    labels: {
      title: "Title", place: "Place", date: "Date", description: "Description", level: "Level",
      remove: "Delete", use: "Use", favorite: "Favorite", search: "Search", filter: "Filter", score: "Score",
      suggestions: "Suggestions", projectLink: "Project Link", viewProject: "View Project"
    },
    templates: {
      title: "Professional Template", text: "An elegant classic template that works instantly with your CV data, with full control over colors, fonts, and photo."
    },
    analysis: {
      title: "CV Analysis", complete: "Profile Completion", ats: "ATS Score",
      suggestions: ["Add measurable achievements.", "Keep the summary between 3 and 4 lines.", "Add keywords from the job description.", "Sort experience from newest to oldest."]
    },
    dashboard: {
      title: "Dashboard", welcome: "Welcome to CareerCraft - completely free",
      cards: ["Templates available", "Fonts available", "Color palettes", "Completed sections"]
    },
    footer: "© 2026 CareerCraft. All rights reserved."
  }
};

// Only the classic single-column layout remains.
const layoutMeta = [
  { id: "classic", ar: "كلاسيكي", en: "Classic" }
];

const templates = [
  { id: "classic-plain", ar: "كلاسيكي بسيط", en: "Classic Plain", layout: "classic", cls: "tpl-layout-classic dec-plain" },
  { id: "classic-double", ar: "كلاسيكي بإطار مزدوج", en: "Classic Double Frame", layout: "classic", cls: "tpl-layout-classic dec-double" },
  { id: "classic-corner", ar: "كلاسيكي بزاوية مميزة", en: "Classic Corner", layout: "classic", cls: "tpl-layout-classic dec-corner" },
  { id: "classic-elegant", ar: "كلاسيكي أنيق", en: "Classic Elegant", layout: "classic", cls: "tpl-layout-classic dec-elegant" },
  { id: "classic-tech", ar: "كلاسيكي شبكي", en: "Classic Tech Grid", layout: "classic", cls: "tpl-layout-classic dec-tech" },
  { id: "classic-ats", ar: "كلاسيكي متوافق مع ATS", en: "Classic ATS-Friendly", layout: "classic", cls: "tpl-layout-classic dec-ats" },
  { id: "classic-soft", ar: "كلاسيكي هادئ", en: "Classic Soft", layout: "classic", cls: "tpl-layout-classic dec-soft" },
  { id: "classic-boldshadow", ar: "كلاسيكي بظل بارز", en: "Classic Bold Shadow", layout: "classic", cls: "tpl-layout-classic dec-boldshadow" },
  { id: "classic-dotted", ar: "كلاسيكي بحدود منقطة", en: "Classic Dotted", layout: "classic", cls: "tpl-layout-classic dec-dotted" },
  { id: "classic-gradient", ar: "كلاسيكي متدرج علوي", en: "Classic Gradient Top", layout: "classic", cls: "tpl-layout-classic dec-gradient" }
];

// Comprehensive list of specialties common in Iraqi universities, grouped by college.
// Selecting one shows a matching badge/logo icon next to the name on the CV.
const specialtyGroups = [
  { ar: "الهندسة", en: "Engineering", items: [
    { id: "civil_eng", ar: "مهندس مدني", en: "Civil Engineer", icon: "building-2" },
    { id: "elec_eng", ar: "مهندس كهرباء", en: "Electrical Engineer", icon: "zap" },
    { id: "mech_eng", ar: "مهندس ميكانيك", en: "Mechanical Engineer", icon: "cog" },
    { id: "arch_eng", ar: "مهندس معماري", en: "Architect", icon: "compass" },
    { id: "comp_eng", ar: "مهندس حاسوب", en: "Computer Engineer", icon: "cpu" },
    { id: "chem_eng", ar: "مهندس كيمياوي", en: "Chemical Engineer", icon: "flask-conical" },
    { id: "petrol_eng", ar: "مهندس نفط", en: "Petroleum Engineer", icon: "fuel" },
    { id: "env_eng", ar: "مهندس بيئة", en: "Environmental Engineer", icon: "leaf" },
    { id: "survey_eng", ar: "مهندس مساحة", en: "Surveying Engineer", icon: "map" }
  ]},
  { ar: "الطب والصحة", en: "Medicine & Health", items: [
    { id: "medicine", ar: "طبيب بشري", en: "Medical Doctor", icon: "stethoscope" },
    { id: "dentistry", ar: "طبيب أسنان", en: "Dentist", icon: "smile" },
    { id: "pharmacy", ar: "صيدلي", en: "Pharmacist", icon: "pill" },
    { id: "nursing", ar: "تمريض", en: "Nursing", icon: "heart-pulse" },
    { id: "med_lab", ar: "مختبرات طبية", en: "Medical Lab Technician", icon: "microscope" },
    { id: "physio", ar: "علاج طبيعي", en: "Physiotherapist", icon: "activity" },
    { id: "vet", ar: "طب بيطري", en: "Veterinarian", icon: "paw-print" }
  ]},
  { ar: "الإدارة والقانون", en: "Business & Law", items: [
    { id: "law", ar: "محامي / قانون", en: "Law", icon: "scale" },
    { id: "accounting", ar: "محاسبة", en: "Accounting", icon: "calculator" },
    { id: "business", ar: "إدارة أعمال", en: "Business Administration", icon: "briefcase" },
    { id: "economics", ar: "اقتصاد", en: "Economics", icon: "trending-up" },
    { id: "statistics", ar: "إحصاء", en: "Statistics", icon: "bar-chart-2" },
    { id: "political_science", ar: "علوم سياسية", en: "Political Science", icon: "landmark" }
  ]},
  { ar: "العلوم والحاسوب", en: "Science & Computing", items: [
    { id: "computer_science", ar: "علوم حاسوب", en: "Computer Science", icon: "code-2" },
    { id: "info_systems", ar: "نظم معلومات", en: "Information Systems", icon: "database" },
    { id: "cyber_security", ar: "أمن سيبراني", en: "Cyber Security", icon: "shield" },
    { id: "ai", ar: "ذكاء اصطناعي", en: "Artificial Intelligence", icon: "brain-circuit" },
    { id: "chemistry", ar: "كيمياء", en: "Chemistry", icon: "flask-conical" },
    { id: "physics", ar: "فيزياء", en: "Physics", icon: "atom" },
    { id: "mathematics", ar: "رياضيات", en: "Mathematics", icon: "sigma" },
    { id: "biology", ar: "علوم حياة", en: "Biology", icon: "dna" },
    { id: "geology", ar: "جيولوجيا", en: "Geology", icon: "mountain" }
  ]},
  { ar: "التربية والآداب", en: "Education & Arts", items: [
    { id: "teaching", ar: "تربية / تعليم", en: "Education / Teaching", icon: "graduation-cap" },
    { id: "arabic_lang", ar: "لغة عربية", en: "Arabic Language", icon: "book-open" },
    { id: "english_lang", ar: "لغة إنكليزية", en: "English Language", icon: "languages" },
    { id: "media", ar: "إعلام وصحافة", en: "Media & Journalism", icon: "newspaper" },
    { id: "fine_arts", ar: "فنون جميلة", en: "Fine Arts", icon: "palette" },
    { id: "history", ar: "تاريخ", en: "History", icon: "landmark" },
    { id: "geography", ar: "جغرافية", en: "Geography", icon: "globe" }
  ]},
  { ar: "الزراعة وأخرى", en: "Agriculture & Other", items: [
    { id: "agriculture", ar: "زراعة", en: "Agriculture", icon: "sprout" },
    { id: "islamic_studies", ar: "علوم إسلامية / شريعة", en: "Islamic Studies", icon: "moon-star" },
    { id: "sports", ar: "تربية رياضية", en: "Physical Education", icon: "dumbbell" },
    { id: "social_work", ar: "خدمة اجتماعية", en: "Social Work", icon: "users" }
  ]}
];

const flatSpecialties = specialtyGroups.flatMap(g => g.items);
const photoFrames = ["circle", "rounded", "square", "hex", "badge", "polaroid"];

// Resolves the CV's chosen specialty (or free-typed "other" text) to a display icon + label.
function getSpecialtyDisplay(cv) {
  if (!cv.specialty) return null;
  if (cv.specialty === "other") {
    const label = (cv.specialtyCustom || "").trim();
    return label ? { icon: "briefcase", label } : null;
  }
  const found = flatSpecialties.find(x => x.id === cv.specialty);
  if (found) return { icon: found.icon, label: state.lang === "ar" ? found.ar : found.en };
  return { icon: "briefcase", label: cv.specialty };
}

const palettes = ["#0877d9", "#159adb", "#00a7a5", "#2f6fed", "#5b6cff", "#16a34a", "#e05263", "#f59e0b", "#111827", "#7c3aed", "#0f766e", "#db2777"];
const textPalettes = ["#172033", "#1e293b", "#000000", "#3f2d20", "#4c1d95", "#334155"];
// 10 fonts, each natively supporting Arabic AND Latin scripts with matching letterforms,
// so the CV looks consistent whether the text is Arabic, English, or mixed.
const fonts = [
  { id: "Cairo", ar: "Cairo — عصري", en: "Cairo — Modern" },
  { id: "Tajawal", ar: "Tajawal — ودود", en: "Tajawal — Friendly" },
  { id: "Almarai", ar: "Almarai — مؤسسي", en: "Almarai — Corporate" },
  { id: "IBM Plex Sans Arabic", ar: "IBM Plex — احترافي", en: "IBM Plex — Professional" },
  { id: "Noto Kufi Arabic", ar: "Noto Kufi — جريء", en: "Noto Kufi — Bold" },
  { id: "El Messiri", ar: "El Messiri — أنيق", en: "El Messiri — Elegant" },
  { id: "Changa", ar: "Changa — هندسي", en: "Changa — Geometric" },
  { id: "Amiri", ar: "Amiri — كلاسيكي", en: "Amiri — Classic Serif" },
  { id: "Vazirmatn", ar: "Vazirmatn — معاصر", en: "Vazirmatn — Contemporary" },
  { id: "Readex Pro", ar: "Readex Pro — ناعم", en: "Readex Pro — Rounded" }
];
const cvLanguages = ["Arabic", "English", "Arabic + English", "French", "German", "Spanish", "Turkish"];
const badgeStyles = ["solid", "outline", "soft"];
const navOrder = ["home", "builder", "templates", "preview", "analysis", "dashboard"];

// Each entry carries its own brand-accurate SVG mark (not the generic icon set) so the
// platform is instantly recognizable on the CV, plus the brand color used for its badge.
const socialPlatforms = [
  { id: "facebook", ar: "فيسبوك", en: "Facebook", color: "#1877F2",
    svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M22 12.06C22 6.53 17.52 2 12 2S2 6.53 2 12.06c0 5 3.66 9.13 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.45 2.91h-2.33V22c4.78-.81 8.44-4.94 8.44-9.94Z"/></svg>` },
  { id: "instagram", ar: "انستقرام", en: "Instagram", color: "#D6249F",
    svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none"/></svg>` },
  { id: "telegram", ar: "تلكرام", en: "Telegram", color: "#26A5E4",
    svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M21.94 4.6 18.6 20.36c-.25 1.1-.9 1.37-1.83.85l-5.06-3.73-2.44 2.35c-.27.27-.5.5-1.02.5l.36-5.16 9.39-8.49c.41-.36-.09-.56-.63-.2L6.7 13.07l-5.02-1.57c-1.09-.34-1.1-1.09.23-1.61L20.5 3.13c.91-.33 1.7.22 1.44 1.47Z"/></svg>` },
  { id: "github", ar: "جيت هب", en: "GitHub", color: "#24292F",
    svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.19c0 4.49 2.87 8.3 6.84 9.64.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.9-2.79.62-3.38-1.22-3.38-1.22-.46-1.19-1.11-1.51-1.11-1.51-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.55 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05a9.3 9.3 0 0 1 5.01 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.94-2.35 4.8-4.58 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.19C22 6.58 17.52 2 12 2Z"/></svg>` }
];

// Accepts a raw username or a pasted profile URL and returns just the clean handle,
// so the CV always displays "@name" instead of a long messy link.
function socialHandle(raw) {
  if (!raw) return "";
  let s = String(raw).trim();
  s = s.replace(/^https?:\/\//i, "").replace(/^(www\.)?(facebook\.com|instagram\.com|t\.me|telegram\.me|github\.com)\//i, "");
  s = s.replace(/^@/, "").replace(/\/+$/, "");
  return s;
}

const app = document.querySelector("#app");
const mainNav = document.querySelector("#mainNav");
const mobilePanel = document.querySelector("#mobilePanel");
const langToggle = document.querySelector("#langToggle");
const themeToggle = document.querySelector("#themeToggle");
const menuToggle = document.querySelector("#menuToggle");
const footerText = document.querySelector("#footerText");

function loadCv() {
  const fallback = {
    name: "", role: "", summary: "", phone: "", email: "", location: "", website: "",
    socials: { facebook: "", instagram: "", telegram: "", github: "" },
    photo: "", specialty: "", specialtyCustom: "", photoFrame: "circle", photoSize: 100, photoAspect: "1:1",
    gender: "", age: "",
    template: "classic-plain", accent: "#0877d9", textColor: "#172033", font: "Cairo", cvLang: "Arabic + English", sticker: "solid",
    sections: {
      education: [], experience: [], skills: [], projects: [], courses: [], certificates: [], languages: [], hobbies: [], references: []
    },
    sectionOrder: ["education", "experience", "skills", "projects", "courses", "certificates", "languages", "hobbies", "references"],
    favorites: []
  };
  try {
    return { ...fallback, ...(JSON.parse(localStorage.getItem(storeKey)) || {}) };
  } catch {
    return fallback;
  }
}

function saveCv() {
  localStorage.setItem(storeKey, JSON.stringify(state.cv));
  localStorage.setItem(lastActiveKey, String(Date.now()));
}

function t() { return ui[state.lang]; }
function icon(name) { return `<i data-lucide="${name}"></i>`; }
function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
}

function applyMode() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = t().dir;
  document.documentElement.dataset.theme = state.theme;
  document.body.classList.toggle("en", state.lang === "en");
  langToggle.textContent = state.lang === "ar" ? "EN" : "AR";
  themeToggle.innerHTML = icon(state.theme === "dark" ? "sun" : "moon");
  footerText.textContent = t().footer;
  renderNav();
  window.lucide?.createIcons();
}

function renderNav() {
  const items = navOrder.map(id => `<a class="nav-link ${state.page === id ? "active" : ""}" href="#${id}" data-page="${id}">${t().nav[id]}</a>`).join("");
  mainNav.innerHTML = items;
  mobilePanel.innerHTML = navOrder.map(id => `<a class="nav-link ${state.page === id ? "active" : ""}" href="#${id}" data-page="${id}">${t().nav[id]}</a>`).join("");
}

function go(page) {
  state.page = page || "home";
  location.hash = state.page;
  render();
}

function playThemeAnimation() {
  const layer = document.createElement("div");
  layer.className = `theme-wipe ${state.theme === "dark" ? "to-night" : "to-day"}`;
  layer.innerHTML = `<span>${icon(state.theme === "dark" ? "moon" : "sun")}</span>`;
  document.body.appendChild(layer);
  window.lucide?.createIcons();
  setTimeout(() => layer.remove(), 950);
}

function homePage() {
  const h = t().home;
  return `<section class="hero">
    <div class="hero-grid">
      <div>
        <span class="eyebrow">${icon("sparkles")}${h.kicker}</span>
        <h1>${h.title}</h1>
        <p class="hero-copy">${h.text}</p>
        <div class="hero-actions">
          <button class="btn" data-action="page" data-page="builder">${icon("file-plus-2")}${h.cta}</button>
          <button class="btn secondary" data-action="page" data-page="templates">${icon("layout-template")}${h.templates}</button>
        </div>
      </div>
      <div class="live-device">${cvPreview("mini")}</div>
    </div>
  </section>
  <section class="section"><div class="inner">
    <div class="section-title"><h2>${state.lang === "ar" ? "كل شيء فعال" : "Everything Works"}</h2><p>${state.lang === "ar" ? "الأزرار تحفظ وتضيف وتغير القالب واللون والخط وتنتقل للمعاينة." : "Buttons save, add, style, switch templates, and open preview."}</p></div>
    <div class="grid">${h.features.map((x, i) => `<article class="card"><div class="card-icon">${icon(["calendar-days","layout-template","palette","activity","users","printer"][i])}</div><h3>${x}</h3><p>${state.lang === "ar" ? "مفعلة داخل النسخة الحالية." : "Enabled in this version."}</p></article>`).join("")}</div>
  </div></section>`;
}

function builderPage() {
  const b = t().builder;
  return `<section class="workspace full">
    <div class="topbar">
      <div><h1>${b.title}</h1><p class="muted">${b.subtitle}</p></div>
      <div class="toolbar">
        <button class="btn secondary" data-action="save">${icon("save")}${b.save}</button>
        <button class="btn" data-action="print">${icon("download")}${b.print}</button>
      </div>
    </div>
    <div class="builder-shell">
      <div class="builder-form">
        <article class="card">
          <h2>${b.personal}</h2>
          ${input("name", b.name, b.placeholders.name)}
          ${input("role", b.role, b.placeholders.role)}
          <label class="field"><span>${b.specialty}</span>
            <select data-cv="specialty">
              <option value="">${b.noSpecialty}</option>
              ${specialtyGroups.map(g => `<optgroup label="${state.lang === "ar" ? g.ar : g.en}">${g.items.map(it => `<option value="${it.id}" ${state.cv.specialty === it.id ? "selected" : ""}>${state.lang === "ar" ? it.ar : it.en}</option>`).join("")}</optgroup>`).join("")}
              <option value="other" ${state.cv.specialty === "other" ? "selected" : ""}>${b.otherSpecialty}</option>
            </select>
          </label>
          ${state.cv.specialty === "other" ? input("specialtyCustom", b.specialtyCustomLabel, b.placeholders.specialtyCustom) : ""}
          <div class="form-grid">
            <label class="field"><span>${b.gender}</span>
              <select data-cv="gender">
                <option value="" ${state.cv.gender === "" ? "selected" : ""}>${b.genderNone}</option>
                <option value="male" ${state.cv.gender === "male" ? "selected" : ""}>${b.genderMale}</option>
                <option value="female" ${state.cv.gender === "female" ? "selected" : ""}>${b.genderFemale}</option>
              </select>
            </label>
            <label class="field"><span>${b.age}</span><input type="number" min="14" max="99" data-cv="age" value="${esc(state.cv.age)}" placeholder="${b.placeholders.age}" /></label>
          </div>
          ${textarea("summary", b.summary, b.placeholders.summary)}
          <div class="form-grid">
            ${input("phone", b.phone, b.placeholders.phone)}
            ${input("email", b.email, b.placeholders.email)}
            ${input("location", b.location, b.placeholders.location)}
            ${input("website", b.website, b.placeholders.website)}
          </div>
          <label class="field-label">${b.photo}</label>
          <div class="photo-row">
            <div class="photo-thumb avatar-frame-${state.cv.photoFrame} ${state.cv.photo ? "" : "empty"}" style="${state.cv.photo ? `background-image:url('${state.cv.photo}')` : ""}">${state.cv.photo ? "" : icon("image")}</div>
            <input type="file" id="photoInput" accept="image/*" />
            ${state.cv.photo ? `<button class="btn secondary mini" type="button" data-action="remove-photo">${icon("trash-2")}${b.removePhoto}</button>` : ""}
          </div>
          <label class="field-label">${b.photoFrame}</label>
          <select data-cv="photoFrame">${photoFrames.map(f => `<option value="${f}" ${state.cv.photoFrame === f ? "selected" : ""}>${b.frameNames[f]}</option>`).join("")}</select>
          <label class="field-label">${b.photoSize} <span class="muted">(${state.cv.photoSize || 100}%)</span></label>
          <input type="range" min="60" max="160" step="5" data-cv="photoSize" value="${state.cv.photoSize || 100}" class="photo-size-slider" />
        </article>
        <article class="card">
          <h2>${b.style}</h2>
          <div class="form-grid">
            ${select("template", b.template, templates.map(x => [x.id, state.lang === "ar" ? x.ar : x.en]))}
            ${select("font", b.font, fonts.map(x => [x.id, state.lang === "ar" ? x.ar : x.en]))}
            ${select("cvLang", b.cvLang, cvLanguages.map(x => [x, x]))}
            ${select("sticker", b.sticker, badgeStyles.map(x => [x, x]))}
          </div>
          <label class="field-label">${b.accent}</label>
          <div class="swatches">${palettes.map(c => `<button class="swatch ${state.cv.accent === c ? "active" : ""}" style="--sw:${c}" data-action="accent" data-value="${c}" title="${c}"></button>`).join("")}<input type="color" class="color-picker" data-cv-color="accent" value="${state.cv.accent}" title="${b.customColor}" /></div>
          <label class="field-label">${b.textColor}</label>
          <div class="swatches">${textPalettes.map(c => `<button class="swatch round ${state.cv.textColor === c ? "active" : ""}" style="--sw:${c}" data-action="text-color" data-value="${c}" title="${c}"></button>`).join("")}<input type="color" class="color-picker" data-cv-color="textColor" value="${state.cv.textColor}" title="${b.customColor}" /></div>
        </article>
        <article class="card">
          <h2>${b.social}</h2>
          <div class="form-grid social-grid">${socialPlatforms.map(p => socialInput(p, p.en, b.socialPlaceholders[p.id])).join("")}</div>
        </article>
        <article class="card">
          <h2>${b.sections}</h2>
          <div class="section-editor">${state.cv.sectionOrder.map((key, i) => sectionEditor(key, i)).join("")}</div>
        </article>
      </div>
      <aside class="preview-stick">${cvPreview()}</aside>
    </div>
  </section>`;
}

function input(key, label, placeholder = "") {
  return `<label class="field"><span>${label}</span><input data-cv="${key}" value="${esc(state.cv[key])}" placeholder="${esc(placeholder)}" /></label>`;
}

function textarea(key, label, placeholder = "") {
  return `<label class="field"><span>${label}</span><textarea data-cv="${key}" rows="4" placeholder="${esc(placeholder)}">${esc(state.cv[key])}</textarea></label>`;
}

function select(key, label, options) {
  return `<label class="field"><span>${label}</span><select data-cv="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${state.cv[key] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
}

function socialInput(platform, label, placeholder = "") {
  const value = (state.cv.socials || {})[platform.id] || "";
  return `<label class="field social-field"><span>${platform.svg}${label}</span><input data-social="${platform.id}" value="${esc(value)}" placeholder="${esc(placeholder)}" /></label>`;
}

function sectionEditor(key, orderIndex) {
  const name = t().builder.sectionNames[key];
  const dragHint = state.lang === "ar" ? "اسحب لإعادة الترتيب" : "Drag to reorder";
  return `<details open class="cv-section-edit">
    <summary>
      <span class="drag-handle" draggable="true" data-drag-section="${orderIndex}" title="${dragHint}">${icon("grip-vertical")}</span>
      <span class="section-name">${name}</span>
      <button class="btn mini" data-action="add-section" data-section="${key}" type="button">${icon("plus")}${t().builder.add}</button>
    </summary>
    <div class="section-items">${state.cv.sections[key].map((item, i) => itemEditor(key, item, i)).join("")}</div>
  </details>`;
}

function itemEditor(section, item, index) {
  const labels = t().labels;
  const b = t().builder;
  const simple = ["skills", "languages", "hobbies", "references"].includes(section);
  const isEducation = section === "education";
  const isProject = section === "projects";
  const dragHint = state.lang === "ar" ? "اسحب لإعادة الترتيب" : "Drag to reorder";
  const degreeOrder = ["none", "diploma", "bachelor", "master", "doctorate"];
  const degreeField = isEducation ? `<label class="field"><span>${b.degree}</span>
    <select data-item="${section}:${index}:degree">${degreeOrder.map(d => `<option value="${d === "none" ? "" : d}" ${(item.degree || "") === (d === "none" ? "" : d) ? "selected" : ""}>${b.degreeLevels[d]}</option>`).join("")}</select>
  </label>` : "";
  const linkField = isProject ? `<label class="field"><span>${labels.projectLink}</span><input data-item="${section}:${index}:link" value="${esc(item.link || "")}" placeholder="https://github.com/username/project" /></label>` : "";
  return `<div class="item-editor" draggable="true" data-drag-item="${index}" data-drag-item-section="${section}">
    <div class="item-editor-head"><span class="drag-handle" title="${dragHint}">${icon("grip-vertical")}</span><span class="muted item-drag-hint">${dragHint}</span></div>
    <div class="form-grid">
      <label class="field"><span>${labels.title}</span><input data-item="${section}:${index}:title" value="${esc(item.title)}" /></label>
      ${degreeField}
      ${simple ? `<label class="field"><span>${labels.level}</span><input data-item="${section}:${index}:level" value="${esc(item.level || "")}" /></label>` : `
      <label class="field"><span>${labels.place}</span><input data-item="${section}:${index}:place" value="${esc(item.place || "")}" /></label>
      <label class="field"><span>${labels.date}</span><input data-item="${section}:${index}:date" value="${esc(item.date || "")}" /></label>`}
      ${linkField}
    </div>
    <label class="field"><span>${labels.description}</span><textarea rows="2" data-item="${section}:${index}:description">${esc(item.description || "")}</textarea></label>
    <button class="btn secondary mini" data-action="remove-section" data-section="${section}" data-index="${index}" type="button">${icon("trash-2")}${labels.remove}</button>
  </div>`;
}

function templatesPage() {
  const c = t().templates;
  return `<section class="workspace full">
    <div class="section-title"><div><h1>${c.title}</h1><p>${c.text}</p></div></div>
    <div class="grid">${templates.map((tpl, i) => {
      const accent = palettes[i % palettes.length];
      const label = state.lang === "ar" ? tpl.ar : tpl.en;
      return `<article class="card template-card" data-template-card="${label.toLowerCase()}">
      <div class="template-mini ${tpl.cls}" style="--cv-accent:${accent}">${cvPreview("thumb", tpl.id, accent)}</div>
      <h3>${label}</h3>
      <div class="toolbar">
        <button class="tool-btn" data-action="favorite" data-template="${tpl.id}" title="${t().labels.favorite}">${icon(state.cv.favorites.includes(tpl.id) ? "heart" : "heart-plus")}</button>
        <button class="btn" data-action="use-template" data-template="${tpl.id}">${icon("check")}${t().labels.use}</button>
      </div>
    </article>`;
    }).join("")}</div>
  </section>`;
}

function previewPage() {
  return `<section class="workspace full">
    <div class="topbar">
      <div><h1>${t().nav.preview}</h1><p class="muted">${state.lang === "ar" ? "المعاينة النهائية للسيرة." : "Final CV preview."}</p></div>
      <div class="toolbar"><button class="btn secondary" data-action="page" data-page="builder">${icon("edit-3")}${t().labels.title}</button><button class="btn" data-action="print">${icon("download")}${t().builder.print}</button></div>
    </div>
    <div class="preview-center">${cvPreview()}</div>
  </section>`;
}

function analysisPage() {
  const score = calcScore();
  const a = t().analysis;
  return `<section class="workspace full">
    <h1>${a.title}</h1>
    <div class="grid two">
      <article class="card"><h2>${a.complete}</h2><strong class="score">${score.complete}%</strong><div class="progress"><span style="width:${score.complete}%"></span></div></article>
      <article class="card"><h2>${a.ats}</h2><strong class="score">${score.ats}%</strong><div class="progress"><span style="width:${score.ats}%"></span></div></article>
    </div>
    <article class="card"><h2>${t().labels.suggestions}</h2>${a.suggestions.map(x => `<div class="list-row"><span>${x}</span>${icon("check-circle-2")}</div>`).join("")}</article>
  </section>`;
}

function dashboardPage() {
  const d = t().dashboard;
  const score = calcScore();
  return `<section class="workspace full">
    <div class="card welcome"><h1>${d.welcome}</h1></div>
    <div class="grid four">${[
      ["layout-template", d.cards[0], templates.length], ["type", d.cards[1], fonts.length], ["palette", d.cards[2], palettes.length], ["check-circle", d.cards[3], `${score.sections}/9`]
    ].map(metric).join("")}</div>
  </section>`;
}

function metric([ico, label, value]) {
  return `<article class="card stat"><div class="card-icon">${icon(ico)}</div><strong>${value}</strong><p class="muted">${label}</p></article>`;
}

function cvPreview(size = "full", forcedTemplate, forcedAccent, forcedCv) {
  const cv = forcedCv || state.cv;
  const tpl = templates.find(x => x.id === (forcedTemplate || cv.template)) || templates[0];
  const accent = forcedAccent || cv.accent;
  const mini = size !== "full";
  const genderIcon = cv.gender === "male" ? "mars" : cv.gender === "female" ? "venus" : "";
  const genderLabel = cv.gender === "male" ? (state.lang === "ar" ? "ذكر" : "Male") : cv.gender === "female" ? (state.lang === "ar" ? "أنثى" : "Female") : "";
  const ageLabel = cv.age ? (state.lang === "ar" ? `${cv.age} سنة` : `${cv.age} yrs`) : "";
  const contact = [
    ["mail", cv.email], ["phone", cv.phone], ["map-pin", cv.location], ["link", cv.website],
    [genderIcon, genderLabel], ["cake", ageLabel]
  ].filter(x => x[1]);
  const socialBadgesHtml = socialPlatforms
    .map(p => ({ p, handle: socialHandle((cv.socials || {})[p.id]) }))
    .filter(x => x.handle)
    .map(({ p, handle }) => `<span class="social-badge" style="--social-color:${p.color}">${p.svg}${esc(handle)}</span>`)
    .join("");
  const renderContactBadges = (extraClass = "") => `<div class="contact-badges ${extraClass}">${contact.map(([ico, val]) => `<span>${icon(ico)}${esc(val)}</span>`).join("")}${socialBadgesHtml}</div>`;
  const spec = getSpecialtyDisplay(cv);
  const initials = esc((cv.name || "CV").split(" ").map(x => x[0]).join("").slice(0, 2).toUpperCase());
  const frameCls = `avatar-frame-${cv.photoFrame || "circle"}`;
  const sizeScale = Number(cv.photoSize || 100) / 100;
  const [aspW, aspH] = (cv.photoAspect || "1:1").split(":").map(Number);
  const squareOnlyFrames = ["circle", "hex", "badge"];
  const avatarHtml = () => {
    const base = 72;
    const maxLong = 108;
    const longPx = Math.round(base * sizeScale);
    const forceSquare = squareOnlyFrames.includes(cv.photoFrame || "circle");
    const ratioW = forceSquare ? 1 : aspW;
    const ratioH = forceSquare ? 1 : aspH;
    let wPx = ratioW >= ratioH ? longPx : Math.round(longPx * (ratioW / ratioH));
    let hPx = ratioH >= ratioW ? longPx : Math.round(longPx * (ratioH / ratioW));
    const overshoot = Math.max(wPx, hPx) / maxLong;
    if (overshoot > 1) { wPx = Math.round(wPx / overshoot); hPx = Math.round(hPx / overshoot); }
    // max-width:100% + aspect-ratio makes this shrink safely inside any container
    // (narrow sidebar column, mobile view, etc.) instead of just relying on a fixed px cap.
    const sizeStyle = `width:${wPx}px; max-width:100%; aspect-ratio:${ratioW}/${ratioH}; height:auto; min-width:0; font-size:${Math.round(Math.min(wPx, hPx) * 0.34)}px;`;
    return cv.photo
      ? `<div class="avatar avatar-photo ${frameCls}" style="${sizeStyle} background-image:url('${cv.photo}')"></div>`
      : `<div class="avatar ${frameCls}" style="${sizeStyle}">${initials}</div>`;
  };

  const order = (cv.sectionOrder && cv.sectionOrder.length) ? cv.sectionOrder : Object.keys(cv.sections);
  // Cleans up a pasted project URL and guarantees it has a protocol, so the
  // rendered <a> always opens the actual project instead of a broken relative link.
  const projectHref = (raw) => {
    if (!raw) return "";
    const s = raw.trim();
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
  };
  const renderSectionKeys = (keys) => keys.map(key => {
    const items = cv.sections[key] || [];
    if (!items.length) return "";
    return `<section class="resume-section"><h3>${t().builder.sectionNames[key]}</h3>${items.map(item => `<div class="resume-item"><strong>${esc(item.title)}</strong>${key === "education" && item.degree ? `<span>${esc(t().builder.degreeLevels[item.degree] || "")}</span>` : ""}${item.place || item.date ? `<span>${esc([item.place, item.date].filter(Boolean).join(" | "))}</span>` : ""}${item.level ? `<span>${esc(item.level)}</span>` : ""}${item.description ? `<p>${esc(item.description)}</p>` : ""}${key === "projects" && item.link ? `<a class="project-link" href="${esc(projectHref(item.link))}" target="_blank" rel="noopener noreferrer">${icon("external-link")}${esc(t().labels.viewProject)}</a>` : ""}</div>`).join("")}</section>`;
  }).join("");
  const sectionHtml = renderSectionKeys(order);
  const emptyState = `<section class="resume-section"><h3>${state.lang === "ar" ? "ابدأ بإضافة الأقسام" : "Start adding sections"}</h3><p>${state.lang === "ar" ? "التعليم، الخبرات، المهارات، المشاريع، الدورات، الشهادات، اللغات، الهوايات، والمراجع." : "Education, experience, skills, projects, courses, certificates, languages, hobbies, and references."}</p></section>`;

  const nameHtml = esc(cv.name || (state.lang === "ar" ? "اسمك هنا" : "Your Name"));
  const roleHtml = esc(cv.role || (state.lang === "ar" ? "المسمى الوظيفي" : "Job Title"));
  const specHtml = spec ? `<span class="specialty-badge">${icon(spec.icon)}${esc(spec.label)}</span>` : "";
  const summaryHtml = `<p class="resume-summary">${esc(cv.summary || (state.lang === "ar" ? "اكتب نبذة مختصرة تشرح خبرتك وقيمتك المهنية." : "Write a short summary that explains your experience and professional value."))}</p>`;
  const contactRow = renderContactBadges();

  let bodyHtml;
  if (tpl.layout === "sidebar") {
    bodyHtml = `
    <div class="resume-sidebar" dir="${t().dir}">
      ${avatarHtml()}
      <h2>${nameHtml}</h2>
      <p>${roleHtml}</p>
      ${specHtml}
      ${renderContactBadges("sidebar-contact")}
    </div>
    <div class="resume-main" dir="${t().dir}">
      ${summaryHtml}
      ${sectionHtml || emptyState}
    </div>`;
  } else if (tpl.layout === "banner") {
    bodyHtml = `
    <header class="resume-banner">
      ${avatarHtml()}
      <h2>${nameHtml}</h2>
      <p>${roleHtml}</p>
      ${specHtml}
    </header>
    ${contactRow}
    ${summaryHtml}
    ${sectionHtml || emptyState}`;
  } else if (tpl.layout === "geometric") {
    const listTypes = ["skills", "languages", "hobbies", "references"];
    const detailTypes = ["education", "experience", "projects", "courses", "certificates"];
    const sideKeys = order.filter(k => listTypes.includes(k));
    const mainKeys = order.filter(k => detailTypes.includes(k));
    const sideHtml = renderSectionKeys(sideKeys);
    const mainHtml = renderSectionKeys(mainKeys);
    bodyHtml = `
    <header class="geo-head" dir="ltr">
      <div class="geo-text" dir="${t().dir}">
        <h2>${nameHtml}</h2>
        <div class="geo-role-badge">${roleHtml}</div>
        ${specHtml}
      </div>
      <div class="geo-photo">${avatarHtml()}</div>
    </header>
    <div class="geo-body">
      <aside class="geo-sidebar" dir="${t().dir}">
        <h3>${state.lang === "ar" ? "معلومات التواصل" : "Contact"}</h3>
        <div class="contact-badges sidebar-contact">${contact.map(([ico, val]) => `<span>${icon(ico)}${esc(val)}</span>`).join("")}${socialBadgesHtml}</div>
        ${sideHtml}
      </aside>
      <main class="geo-main" dir="${t().dir}">
        ${summaryHtml}
        ${mainHtml || (sideHtml ? "" : emptyState)}
      </main>
    </div>`;
  } else {
    bodyHtml = `
    <header class="resume-head">
      ${avatarHtml()}
      <div>
        <h2>${nameHtml}</h2>
        <p>${roleHtml}</p>
        ${specHtml}
      </div>
    </header>
    ${contactRow}
    ${summaryHtml}
    ${sectionHtml || emptyState}`;
  }

  return `<article class="resume-paper ${tpl.cls} badge-${cv.sticker} ${mini ? "resume-mini" : ""}" style="--cv-accent:${accent}; --cv-text:${cv.textColor || "#172033"}; font-family:'${cv.font}', Cairo, Inter, sans-serif">${bodyHtml}</article>`;
}

// Shrinks the resume paper (via CSS zoom, which reflows layout) so the whole CV
// always lands on a single A4 page when printed/saved as PDF, no matter how much
// content was added. The print stylesheet already tightens spacing/type first, so
// this only needs to nudge things further for unusually long CVs - the floor keeps
// text from ever shrinking past a comfortably readable size.
function fitCvToOnePage() {
  const paper = document.querySelector(".resume-paper");
  if (!paper) return;
  paper.style.zoom = 1;
  const mmToPx = 96 / 25.4;
  const pageHeightPx = (297 - 20) * mmToPx; // A4 height minus the 10mm top+bottom @page margin
  if (paper.scrollHeight <= pageHeightPx) return;
  let ratio = Math.max(0.72, Math.min(1, pageHeightPx / paper.scrollHeight));
  paper.style.zoom = ratio;
  let guard = 0;
  while (paper.scrollHeight > pageHeightPx && ratio > 0.72 && guard < 15) {
    ratio -= 0.02;
    paper.style.zoom = ratio;
    guard++;
  }
}

function resetCvZoom() {
  const paper = document.querySelector(".resume-paper");
  if (paper) paper.style.zoom = "";
}

window.addEventListener("beforeprint", fitCvToOnePage);
window.addEventListener("afterprint", resetCvZoom);

function calcScore() {
  const personal = ["name", "role", "summary", "phone", "email", "location"].filter(k => state.cv[k]).length;
  const sections = Object.values(state.cv.sections).filter(v => v.length).length;
  return { complete: Math.min(100, Math.round(((personal / 6) * 45) + ((sections / 9) * 55))), ats: Math.min(98, 55 + sections * 4 + personal * 2), sections };
}

// ---- Interactive photo cropper (Instagram-style: pick an aspect ratio, drag to
// reposition, zoom to scale - only the visible area is kept, the rest is discarded).
// On upload, it first tries to auto-detect the face and frame around it; the person
// can still fine-tune (or fully override) with the same drag/zoom/aspect controls. ----
const cropAspects = [
  { id: "1:1", w: 1, h: 1, ar: "مربع", en: "Square" },
  { id: "4:5", w: 4, h: 5, ar: "عمودي", en: "Portrait" },
  { id: "1.91:1", w: 1.91, h: 1, ar: "أفقي", en: "Landscape" }
];
const cropState = {
  img: null, natW: 0, natH: 0, baseScale: 1, scale: 1, x: 0, y: 0,
  vpW: 280, vpH: 280, aspect: "1:1", faceBox: null,
  dragging: false, startX: 0, startY: 0, origX: 0, origY: 0
};

const FACE_MODEL_URL = "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js/weights/";
let faceModelReady = null;

function ensureFaceModel() {
  if (!faceModelReady) {
    faceModelReady = (async () => {
      if (typeof faceapi === "undefined") throw new Error("face-api unavailable");
      await faceapi.nets.tinyFaceDetector.loadFromUri(FACE_MODEL_URL);
    })();
  }
  return faceModelReady;
}

async function detectFaceBox(img) {
  try {
    await ensureFaceModel();
    const result = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions());
    return result ? result.box : null;
  } catch {
    return null;
  }
}

// Computes the pan/zoom that centers the detected face with natural headshot framing
// (face takes up ~42% of the frame height, with headroom above for hair/shoulders below).
function autoFrameFace(box) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const targetFaceHeightRatio = 0.42;
  let scale = (targetFaceHeightRatio * cropState.vpH) / (box.height * cropState.baseScale);
  scale = Math.min(3, Math.max(1, scale));
  cropState.scale = scale;
  const totalScale = cropState.baseScale * scale;
  cropState.x = cropState.vpW / 2 - cx * totalScale;
  cropState.y = cropState.vpH * 0.42 - cy * totalScale;
  clampCrop();
}

function openCropper(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      cropState.img = img;
      cropState.natW = img.width;
      cropState.natH = img.height;
      cropState.aspect = "1:1";
      cropState.faceBox = null;
      setCropAspect("1:1", true);
      showCropModal(img.src);
      runAutoFaceFrame(img);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

async function runAutoFaceFrame(img) {
  const setStatus = (msg) => { const el = document.querySelector("#cropStatus"); if (el) el.textContent = msg; };
  setStatus(state.lang === "ar" ? "جاري تحليل الصورة لإيجاد الوجه..." : "Analyzing photo for a face...");
  const box = await detectFaceBox(img);
  if (!cropState.img) return; // modal was closed while detecting
  if (box) {
    cropState.faceBox = box;
    autoFrameFace(box);
    applyCropTransform();
    const zoomSlider = document.querySelector("#cropZoom");
    if (zoomSlider) zoomSlider.value = Math.round((cropState.scale - 1) * 100);
    setStatus(state.lang === "ar" ? "✓ تم اكتشاف الوجه وتوسيطه تلقائياً" : "✓ Face detected and centered automatically");
  } else {
    setStatus(state.lang === "ar" ? "لم يتم العثور على وجه - اسحب وكبّر يدوياً" : "No face found - drag and zoom manually");
  }
}

function setCropAspect(id, initial) {
  const a = cropAspects.find(x => x.id === id) || cropAspects[0];
  cropState.aspect = a.id;
  const longSide = 280;
  cropState.vpW = a.w >= a.h ? longSide : Math.round(longSide * (a.w / a.h));
  cropState.vpH = a.h >= a.w ? longSide : Math.round(longSide * (a.h / a.w));
  cropState.baseScale = Math.max(cropState.vpW / cropState.natW, cropState.vpH / cropState.natH);
  cropState.scale = 1;
  const baseW = cropState.natW * cropState.baseScale;
  const baseH = cropState.natH * cropState.baseScale;
  cropState.x = (cropState.vpW - baseW) / 2;
  cropState.y = (cropState.vpH - baseH) / 2;
  if (!initial) {
    const vp = document.querySelector("#cropViewport");
    if (vp) { vp.style.width = `${cropState.vpW}px`; vp.style.height = `${cropState.vpH}px`; }
    const guide = document.querySelector("#cropGuide");
    if (guide) guide.classList.toggle("square", a.id === "1:1");
    if (cropState.faceBox) {
      autoFrameFace(cropState.faceBox);
    }
    const zoom = document.querySelector("#cropZoom");
    if (zoom) zoom.value = Math.round((cropState.scale - 1) * 100);
    applyCropTransform();
  }
}

function cropBounds() {
  const w = cropState.natW * cropState.baseScale * cropState.scale;
  const h = cropState.natH * cropState.baseScale * cropState.scale;
  return { minX: Math.min(0, cropState.vpW - w), maxX: 0, minY: Math.min(0, cropState.vpH - h), maxY: 0 };
}

function clampCrop() {
  const b = cropBounds();
  cropState.x = Math.min(b.maxX, Math.max(b.minX, cropState.x));
  cropState.y = Math.min(b.maxY, Math.max(b.minY, cropState.y));
}

function applyCropTransform() {
  const img = document.querySelector("#cropImg");
  if (!img) return;
  const w = cropState.natW * cropState.baseScale;
  const h = cropState.natH * cropState.baseScale;
  img.style.width = `${w}px`;
  img.style.height = `${h}px`;
  img.style.transform = `translate(${cropState.x}px, ${cropState.y}px) scale(${cropState.scale})`;
}

function showCropModal(src) {
  const isAr = state.lang === "ar";
  const modal = document.createElement("div");
  modal.className = "crop-modal";
  modal.id = "cropModal";
  modal.innerHTML = `
    <div class="crop-box">
      <h3>${isAr ? "اسحب وكبّر لاختيار الجزء الظاهر" : "Drag and zoom to choose the visible part"}</h3>
      <p class="muted crop-status" id="cropStatus">${isAr ? "..." : "..."}</p>
      <div class="crop-aspect-row">${cropAspects.map(a => `<button type="button" class="btn secondary mini ${a.id === "1:1" ? "active" : ""}" data-action="crop-aspect" data-aspect="${a.id}">${isAr ? a.ar : a.en}</button>`).join("")}</div>
      <div class="crop-viewport" id="cropViewport" style="width:${cropState.vpW}px; height:${cropState.vpH}px;">
        <img id="cropImg" src="${src}" draggable="false" alt="" />
        <div class="crop-guide square" id="cropGuide"></div>
      </div>
      <input type="range" id="cropZoom" min="0" max="200" value="0" class="photo-size-slider" />
      <div class="toolbar" style="justify-content:center;">
        <button class="btn secondary" type="button" data-action="crop-cancel">${isAr ? "إلغاء" : "Cancel"}</button>
        <button class="btn" type="button" data-action="crop-confirm">${isAr ? "تم القص" : "Apply Crop"}</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  applyCropTransform();

  modal.addEventListener("click", (e) => {
    if (e.target !== modal) return;
    closeCropModal();
    const input = document.querySelector("#photoInput");
    if (input) input.value = "";
  });

  const viewport = modal.querySelector("#cropViewport");
  viewport.addEventListener("pointerdown", (e) => {
    cropState.dragging = true;
    cropState.startX = e.clientX;
    cropState.startY = e.clientY;
    cropState.origX = cropState.x;
    cropState.origY = cropState.y;
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!cropState.dragging) return;
    cropState.x = cropState.origX + (e.clientX - cropState.startX);
    cropState.y = cropState.origY + (e.clientY - cropState.startY);
    clampCrop();
    applyCropTransform();
  });
  const endDrag = () => { cropState.dragging = false; };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointerleave", endDrag);
  viewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const zoomSlider = modal.querySelector("#cropZoom");
    zoomSlider.value = Math.min(200, Math.max(0, Number(zoomSlider.value) + (e.deltaY < 0 ? 8 : -8)));
    zoomSlider.dispatchEvent(new Event("input"));
  }, { passive: false });

  modal.querySelector("#cropZoom").addEventListener("input", (e) => {
    cropState.scale = 1 + Number(e.target.value) / 100;
    clampCrop();
    applyCropTransform();
  });
}

function closeCropModal() {
  document.querySelector("#cropModal")?.remove();
  cropState.img = null;
}

function confirmCrop() {
  const outLong = 480;
  const outW = cropState.vpW >= cropState.vpH ? outLong : Math.round(outLong * (cropState.vpW / cropState.vpH));
  const outH = cropState.vpH >= cropState.vpW ? outLong : Math.round(outLong * (cropState.vpH / cropState.vpW));
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  const totalScale = cropState.baseScale * cropState.scale;
  const srcX = -cropState.x / totalScale;
  const srcY = -cropState.y / totalScale;
  const srcW = cropState.vpW / totalScale;
  const srcH = cropState.vpH / totalScale;
  ctx.drawImage(cropState.img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);
  state.cv.photo = canvas.toDataURL("image/jpeg", 0.9);
  state.cv.photoAspect = cropState.aspect;
  saveCv();
  closeCropModal();
  const input = document.querySelector("#photoInput");
  if (input) input.value = "";
  render();
}

function addSection(section) {
  state.cv.sections[section].push({ title: "", place: "", date: "", level: "", degree: "", description: "" });
  saveCv();
  render();
}

// Public read-only view: shown when the URL carries ?share=... instead of the normal app.
function render() {
  state.page = (location.hash || "#home").replace("#", "") || "home";
  const views = { home: homePage, builder: builderPage, templates: templatesPage, preview: previewPage, analysis: analysisPage, dashboard: dashboardPage };
  app.innerHTML = (views[state.page] || homePage)();
  renderNav();
  mobilePanel.classList.remove("open");
  window.lucide?.createIcons();
}

document.addEventListener("change", (e) => {
  if (e.target.id !== "photoInput" || !e.target.files || !e.target.files[0]) return;
  openCropper(e.target.files[0]);
});

document.addEventListener("input", (e) => {
  const colorKey = e.target.dataset.cvColor;
  if (colorKey) {
    state.cv[colorKey] = e.target.value;
    saveCv();
    if (document.querySelector(".preview-stick")) document.querySelector(".preview-stick").innerHTML = cvPreview();
    return;
  }
  const cvKey = e.target.dataset.cv;
  const itemKey = e.target.dataset.item;
  const socialKey = e.target.dataset.social;
  if (socialKey) {
    if (!state.cv.socials) state.cv.socials = {};
    state.cv.socials[socialKey] = e.target.value;
    saveCv();
    if (document.querySelector(".preview-stick")) document.querySelector(".preview-stick").innerHTML = cvPreview();
  }
  if (cvKey) {
    state.cv[cvKey] = e.target.value;
    saveCv();
    if (cvKey === "specialty" || cvKey === "photoFrame") { render(); return; }
    if (document.querySelector(".preview-stick")) document.querySelector(".preview-stick").innerHTML = cvPreview();
  }
  if (itemKey) {
    const [section, index, prop] = itemKey.split(":");
    state.cv.sections[section][Number(index)][prop] = e.target.value;
    saveCv();
    if (document.querySelector(".preview-stick")) document.querySelector(".preview-stick").innerHTML = cvPreview();
  }
  if (e.target.dataset.searchTemplate !== undefined) {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll("[data-template-card]").forEach(card => card.style.display = card.dataset.templateCard.includes(q) ? "" : "none");
  }
  window.lucide?.createIcons();
});

let dragState = null;

document.addEventListener("dragstart", (e) => {
  const secHandle = e.target.closest("[data-drag-section]");
  const itemCard = e.target.closest("[data-drag-item]");
  if (secHandle) {
    dragState = { type: "section", index: Number(secHandle.dataset.dragSection) };
    e.dataTransfer.effectAllowed = "move";
    secHandle.closest(".cv-section-edit")?.classList.add("dragging");
  } else if (itemCard) {
    dragState = { type: "item", section: itemCard.dataset.dragItemSection, index: Number(itemCard.dataset.dragItem) };
    e.dataTransfer.effectAllowed = "move";
    itemCard.classList.add("dragging");
  }
});

document.addEventListener("dragover", (e) => {
  if (e.target.closest("[data-drag-section]") || e.target.closest("[data-drag-item]")) e.preventDefault();
});

document.addEventListener("dragend", () => {
  document.querySelectorAll(".dragging").forEach(el => el.classList.remove("dragging"));
});

document.addEventListener("drop", (e) => {
  if (!dragState) return;
  if (dragState.type === "section") {
    const target = e.target.closest("[data-drag-section]");
    if (!target) return;
    e.preventDefault();
    const toIndex = Number(target.dataset.dragSection);
    const order = state.cv.sectionOrder;
    const [moved] = order.splice(dragState.index, 1);
    order.splice(toIndex, 0, moved);
    saveCv();
    render();
  } else if (dragState.type === "item") {
    const target = e.target.closest("[data-drag-item]");
    if (!target || target.dataset.dragItemSection !== dragState.section) return;
    e.preventDefault();
    const toIndex = Number(target.dataset.dragItem);
    const arr = state.cv.sections[dragState.section];
    const [moved] = arr.splice(dragState.index, 1);
    arr.splice(toIndex, 0, moved);
    saveCv();
    render();
  }
  dragState = null;
});

document.addEventListener("click", async (e) => {
  if (e.target.closest(".drag-handle")) e.preventDefault();
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === "page") go(btn.dataset.page);
  if (action === "save") { saveCv(); btn.innerHTML = `${icon("check")} ${state.lang === "ar" ? "تم الحفظ" : "Saved"}`; window.lucide?.createIcons(); }
  if (action === "print") {
    if (!localStorage.getItem("careeros-print-tip-seen")) {
      localStorage.setItem("careeros-print-tip-seen", "1");
      alert(state.lang === "ar"
        ? "قبل الحفظ: بنافذة الطباعة افتح \"مزيد من الإعدادات\" ثم فعّل \"الرسومات الخلفية\" (Background graphics) وأطفئ \"العناوين والتذييلات\" (Headers and footers). هذا يخلي الصورة والألوان تطلع صح وبدون تاريخ أو رابط بأعلى وأسفل الصفحة."
        : "Before saving: in the print window open \"More settings\", then enable \"Background graphics\" and turn off \"Headers and footers\". This makes the photo and colors print correctly, without a date or URL at the top/bottom.");
    }
    fitCvToOnePage();
    window.print();
  }
  if (action === "accent") { state.cv.accent = btn.dataset.value; saveCv(); render(); }
  if (action === "text-color") { state.cv.textColor = btn.dataset.value; saveCv(); render(); }
  if (action === "remove-photo") { state.cv.photo = ""; saveCv(); render(); }
  if (action === "crop-cancel") { closeCropModal(); const input = document.querySelector("#photoInput"); if (input) input.value = ""; }
  if (action === "crop-confirm") { confirmCrop(); }
  if (action === "crop-aspect") {
    setCropAspect(btn.dataset.aspect, false);
    document.querySelectorAll("[data-action=\"crop-aspect\"]").forEach(b => b.classList.toggle("active", b.dataset.aspect === btn.dataset.aspect));
  }
  if (action === "add-section") addSection(btn.dataset.section);
  if (action === "remove-section") { state.cv.sections[btn.dataset.section].splice(Number(btn.dataset.index), 1); saveCv(); render(); }
  if (action === "use-template") { state.cv.template = btn.dataset.template; saveCv(); go("builder"); }
  if (action === "favorite") {
    const id = btn.dataset.template;
    state.cv.favorites = state.cv.favorites.includes(id) ? state.cv.favorites.filter(x => x !== id) : [...state.cv.favorites, id];
    saveCv(); render();
  }

});

langToggle.addEventListener("click", () => {
  state.lang = state.lang === "ar" ? "en" : "ar";
  localStorage.setItem("careeros-lang", state.lang);
  document.body.classList.add("language-flip");
  setTimeout(() => document.body.classList.remove("language-flip"), 620);
  applyMode();
  render();
});

themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem("careeros-theme", state.theme);
  applyMode();
  playThemeAnimation();
});

menuToggle.addEventListener("click", () => mobilePanel.classList.toggle("open"));
window.addEventListener("hashchange", render);

setTimeout(() => document.querySelector("#bootScreen")?.classList.add("hide"), 2000);
applyMode();
render();
