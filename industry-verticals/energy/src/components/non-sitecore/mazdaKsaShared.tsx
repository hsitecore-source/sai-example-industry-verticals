import { Field, ImageField, LinkField, useSitecore } from '@sitecore-content-sdk/nextjs';
import { useI18n } from 'next-localization';

// Items picked in a Multilist field arrive with their own fields
export type MazdaKsaItem<TFields> = {
  id: string;
  name?: string;
  fields: TFields;
};

export type MazdaKsaLinkFields = {
  Link: LinkField;
  Icon?: Field<string>;
};

export type MazdaKsaProductFields = {
  Logo: ImageField;
  Brand: Field<string>;
  Name: Field<string>;
  Description: Field<string>;
  CtaLink: LinkField;
};

export type MazdaKsaFeatureFields = {
  Icon: Field<string>;
  Title: Field<string>;
  Description: Field<string>;
};

export type MazdaKsaServiceFields = {
  Icon: Field<string>;
  Title: Field<string>;
  Description: Field<string>;
  Image: ImageField;
  Link: LinkField;
};

export type MazdaKsaFaqFields = {
  Category: Field<string>;
  Question: Field<string>;
  Answer: Field<string>;
};

// Built-in English and Arabic UI labels; a Sitecore Dictionary entry with the same key overrides them
const LABELS: Record<string, { en: string; ar: string }> = {
  mazda_ksa_menu: { en: 'Menu', ar: 'القائمة' },
  mazda_ksa_close: { en: 'Close', ar: 'إغلاق' },
  mazda_ksa_main_nav: { en: 'Main', ar: 'القائمة الرئيسية' },
  mazda_ksa_search: { en: 'Search', ar: 'البحث' },
  mazda_ksa_learn_more: { en: 'Learn More', ar: 'اعرف المزيد' },
  mazda_ksa_services_nav: { en: 'Services', ar: 'الخدمات' },
  mazda_ksa_faq_categories: { en: 'FAQ categories', ar: 'تصنيفات الأسئلة' },
  mazda_ksa_follow_us: { en: 'Follow us', ar: 'تابعنا' },
  mazda_ksa_app_store: { en: 'Download on the', ar: 'حمّل من' },
  mazda_ksa_google_play: { en: 'Get it on', ar: 'احصل عليه من' },
};

export const isArabicLocale = (locale?: string) => (locale || 'en').toLowerCase().startsWith('ar');

/** Returns a label function for the current page language */
export const useMazdaKsaLabels = () => {
  const { page } = useSitecore();
  const { t } = useI18n();
  const arabic = isArabicLocale(page.locale);
  return {
    arabic,
    isEditing: page.mode.isEditing,
    label: (key: string) => t(key) || (LABELS[key] ? LABELS[key][arabic ? 'ar' : 'en'] : key),
  };
};

/** Multilist fields can arrive empty or missing; always hand back an array */
export const mazdaKsaItems = <T,>(value: unknown): MazdaKsaItem<T>[] =>
  Array.isArray(value) ? (value as MazdaKsaItem<T>[]).filter((item) => item?.fields) : [];

/** A Multi-Line Text field holding one entry per line */
export const mazdaKsaLines = (field?: Field<string>): string[] =>
  (field?.value ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
