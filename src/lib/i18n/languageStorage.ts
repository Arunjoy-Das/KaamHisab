import type { LanguageCode } from '@/types/kaamhisaab';

export const LANGUAGE_STORAGE_KEY = 'kaamhisaab_language';
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

function isValidLanguage(value: unknown): value is LanguageCode {
  return value === 'or' || value === 'hi' || value === 'en';
}

export function hasSavedLanguage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isValidLanguage(saved);
  } catch {
    return false;
  }
}

export function getSavedLanguage(): LanguageCode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_LANGUAGE;
    }
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isValidLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function saveLanguagePreference(language: LanguageCode): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
