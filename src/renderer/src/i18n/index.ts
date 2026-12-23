import type { UiLanguage } from '@shared/types';
import { en, type TranslationDict } from './en';
import { my } from './my';

const dicts: Record<UiLanguage, TranslationDict> = { en, my };

export function useTranslations(lang: UiLanguage): TranslationDict {
  return dicts[lang];
}
