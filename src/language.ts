import { createContext, useContext, useEffect, useState } from "react";
export type Language = "ko" | "en";
export const LanguageContext = createContext<Language>("ko");
export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("counsel.language");
      if (saved === "ko" || saved === "en") return saved;
    } catch {}
    return navigator.language?.toLowerCase().startsWith("en") ? "en" : "ko";
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("counsel.language", language);
    } catch {}
  }, [language]);
  return [language, setLanguage] as const;
}
export function useText() {
  const language = useContext(LanguageContext);
  return (ko: string, en: string) => (language === "en" ? en : ko);
}
