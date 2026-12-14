export type Locale = "en" | "hi" | "te";

// Machine-translated Hindi & Telugu strings should be reviewed by a native speaker before release.
export const TRANSLATIONS: Record<Locale, Record<string, string>> = {
  en: {
    dashboard: "Dashboard",
    startPractice: "Start practice",
    analyzeResume: "Analyse resume",
    notes: "Personal Notes",
    onboarding: "Personalise Setup",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    startPractice: "अभ्यास शुरू करें",
    analyzeResume: "रिज़्यूमे विश्लेषण करें",
    notes: "व्यक्तिगत नोट्स",
    onboarding: "सेटअप कस्टमाइज़ करें",
  },
  te: {
    dashboard: "డాష్‌బోర్డ్",
    startPractice: "అభ్యాసం ప్రారంభించండి",
    analyzeResume: "రెజ్యూమ్ విశ్లేషించండి",
    notes: "వ్యక్తిగత గమనికలు",
    onboarding: "సెటప్ వ్యక్తిగతీకరించండి",
  },
};

export function t(locale: Locale, key: string): string {
  return TRANSLATIONS[locale]?.[key] || TRANSLATIONS.en[key] || key;
}
