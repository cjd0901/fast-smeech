import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MESSAGES, type Messages } from "./messages";
import { SUPPORTED_LOCALES, type Locale } from "./types";

const LOCALE_STORAGE_KEY = "fast-smeech:locale:v1";

function detectInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "zh-CN" || saved === "zh-TW" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors
  }
  const nav = (navigator.language || "").toLowerCase();
  if (nav.startsWith("zh-tw") || nav.startsWith("zh-hk") || nav.startsWith("zh-hant")) {
    return "zh-TW";
  }
  if (nav.startsWith("en")) return "en";
  return "zh-CN";
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectInitialLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const t = MESSAGES[locale];

  useEffect(() => {
    const meta = SUPPORTED_LOCALES.find((l) => l.code === locale);
    if (meta) {
      document.documentElement.lang = meta.htmlLang;
    }
    document.title = t.docTitle;
  }, [locale, t.docTitle]);

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
