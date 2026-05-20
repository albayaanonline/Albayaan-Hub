import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { translations, Language, Translations } from "@/constants/translations";

export type { Language, Translations };

export type Currency = "USD" | "SLSH";
export type Theme = "dark" | "light";

const SLSH_RATE = 11000;

interface SettingsState {
  language: Language;
  currency: Currency;
  theme: Theme;
  t: Translations;
  setLanguage: (l: Language) => void;
  setCurrency: (c: Currency) => void;
  setTheme: (t: Theme) => void;
  formatCurrency: (usdAmount: number) => string;
}

const SettingsContext = createContext<SettingsState | null>(null);

const defaultSettings = {
  language: "en" as Language,
  currency: "USD" as Currency,
  theme: "dark" as Theme,
};

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageSt] = useState<Language>(defaultSettings.language);
  const [currency, setCurrencySt] = useState<Currency>(defaultSettings.currency);
  const [theme, setThemeSt] = useState<Theme>(defaultSettings.theme);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("albayaan_settings");
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.language && translations[saved.language as Language]) setLanguageSt(saved.language);
          if (saved.currency) setCurrencySt(saved.currency);
          if (saved.theme) setThemeSt(saved.theme);
        }
      } catch (_) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem("albayaan_settings", JSON.stringify({ language, currency, theme })).catch(() => {});
  }, [language, currency, theme, loaded]);

  // Always render children — use defaults until AsyncStorage loads

  const setLanguage = useCallback((l: Language) => setLanguageSt(l), []);
  const setCurrency = useCallback((c: Currency) => setCurrencySt(c), []);
  const setTheme = useCallback((t: Theme) => setThemeSt(t), []);

  const formatCurrency = useCallback((usdAmount: number): string => {
    if (currency === "SLSH") {
      const slsh = Math.round(usdAmount * SLSH_RATE);
      return `${slsh.toLocaleString()} SLSH`;
    }
    return `$${usdAmount.toLocaleString()}`;
  }, [currency]);

  const t = translations[language];

  return (
    <SettingsContext.Provider value={{ language, currency, theme, t, setLanguage, setCurrency, setTheme, formatCurrency }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsState {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    return {
      language: "en", currency: "USD", theme: "dark",
      t: translations.en,
      setLanguage: () => {}, setCurrency: () => {}, setTheme: () => {},
      formatCurrency: (n) => `$${n.toLocaleString()}`,
    };
  }
  return ctx;
}
