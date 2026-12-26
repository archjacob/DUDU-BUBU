import type { LanguageCode } from '../types/gameTypes';
import { en, type TranslationDict } from '../../locales/en';
import { sq } from '../../locales/sq';

const DICTIONARIES: Record<LanguageCode, TranslationDict> = {
  en,
  sq,
};

let activeLang: LanguageCode = 'en';

export function setLanguage(lang: LanguageCode): void {
  activeLang = lang;
}

export function getLanguage(): LanguageCode {
  return activeLang;
}

export function getDict(lang: LanguageCode = activeLang): TranslationDict {
  return DICTIONARIES[lang];
}

export function t(key: keyof TranslationDict, lang: LanguageCode = activeLang): string {
  const value = DICTIONARIES[lang][key];
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value;
}

export function tQuips(lang: LanguageCode = activeLang): string[] {
  return DICTIONARIES[lang].deathQuips;
}
