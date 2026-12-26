import {
  createContext,
  JSX,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useI18n } from 'next-localization';
import {
  Field,
  ImageField,
  LinkField,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';

/** Editable field from a ComponentQuery (`{ jsonValue }`) */
export type SnField<T = Field<string>> = { jsonValue?: T } | null | undefined;
/** Plain value from a ComponentQuery (`{ value }`) */
export type SnValue = { value?: string } | null | undefined;
export type SnTarget<T> = { targetItem?: T | null } | null | undefined;
export type SnTargets<T> = { targetItems?: T[] | null } | null | undefined;
export type SnDatasource<T> = { data?: { datasource?: T | null } };
export type SnContext<T> = { data?: { contextItem?: T | null } };

export type SnLink = { id: string; label: SnField; target: SnField<LinkField> };
export type SnSector = { key: SnValue; title: SnValue };
export type SnService = {
  id?: string;
  key: SnValue;
  title: SnField;
  summary: SnField;
  audience: SnValue;
  sector: SnTarget<SnSector>;
};

/** A single space blanks a field that has a default value */
export const plain = (field: SnField): string => (field?.jsonValue?.value ?? '').toString().trim();

export const hasImage = (field?: SnField<ImageField>): boolean => !!field?.jsonValue?.value?.src;

/** Dictionary lookup. Keys contain dots, so they are passed as one path segment. */
export const useT = () => {
  const i18n = useI18n();
  return useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const phrase = (i18n.t as (k: string | string[]) => string)([key]) || key;
      return Object.entries(params || {}).reduce(
        (text, [name, value]) => text.replace(`{${name}}`, String(value)),
        phrase
      );
    },
    [i18n]
  );
};

const LOCALE_PREFIX = /^\/(ar-SA|en)(?=\/|\?|#|$)/i;
export const stripLocale = (path: string): string => {
  const bare = path.replace(LOCALE_PREFIX, '');
  return bare.startsWith('/') ? bare : `/${bare}`;
};

/** Current page language, direction-independent route and a builder for language-aware URLs */
export const useRoute = () => {
  const { page } = useSitecore();
  const { defaultLocale } = useRouter();
  const locale = page.locale || defaultLocale || 'ar-SA';
  const itemPath = page.layout?.sitecore?.context?.itemPath;
  const current = stripLocale(typeof itemPath === 'string' ? itemPath.split('?')[0] : '/');
  const url = useCallback(
    (path: string, language: string = locale): string => {
      if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
      const bare = stripLocale(path);
      if (language === defaultLocale) return bare;
      return `/${language}${bare === '/' ? '' : bare.replace(/^\/(?=[?#])/, '')}`;
    },
    [defaultLocale, locale]
  );
  return { locale, isArabic: locale.toLowerCase().startsWith('ar'), current, url };
};

/** Full target of a general link, including its query string and anchor */
export const linkTarget = (field?: SnField<LinkField>): string => {
  const value = field?.jsonValue?.value;
  if (!value) return '';
  const anchor = (value.anchor || '').toString().replace(/^#/, '');
  const query = (value.querystring || '').toString().replace(/^\?/, '');
  let href = value.linktype === 'anchor' ? '' : (value.href || '').trim();
  if (/^https?:\/\/$/i.test(href)) return '';
  if (query && !href.includes('?')) href = `${href}?${query}`;
  if (anchor && !href.includes('#')) href = `${href}#${anchor}`;
  return href;
};

/** Set in sessionStorage when the operator licence form is sent, read by My Transport */
export const DEMO_APPLICATION_KEY = 'sn-demo-application';

/** Sector key of the current page (/sectors/roads -> roads), or empty on any other page */
export const usePageSector = (): string =>
  useRoute().current.match(/^\/sectors\/([^/?#]+)/)?.[1] || '';

export const useEditing = (): boolean => useSitecore().page.mode.isEditing;

/** Hint shown to authors only, when a component has nothing to render yet */
export const SnEmptyHint = ({ name }: { name: string }): JSX.Element | null =>
  useEditing() ? (
    <div className="component sitecorenation sn-empty">
      <span className="is-empty-hint">{name}</span>
    </div>
  ) : null;

export const SnAnchor = ({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
} & Omit<JSX.IntrinsicElements['a'], 'href' | 'ref'>): JSX.Element => {
  const { url } = useRoute();
  // next/link resolves "#id" against the internal site path (/_site_...) on multisite hosts
  if (href.startsWith('#')) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={url(href)} locale={false} className={className} {...rest}>
      {children}
    </Link>
  );
};

/** Arrow that follows the reading direction (mirrored in CSS for right-to-left pages) */
export const SnArrow = (): JSX.Element => (
  <svg className="sn-arrow" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path
      d="M4 10h11M10.5 5.5 15 10l-4.5 4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SnImage = ({
  field,
  alt = '',
  className,
  sizes = '100vw',
  priority,
}: {
  field?: SnField<ImageField>;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}): JSX.Element | null => {
  const image = field?.jsonValue;
  if (!image?.value?.src) return null;
  const { src, width, height } = image.value;
  return (
    <ContentSdkImage
      field={{ value: { src, alt, width: width || 1672, height: height || 941 } }}
      editable={false}
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized
    />
  );
};

/** 1 December 2026 / 1 ديسمبر 2026: Gregorian, Western digits in both languages */
export const formatDate = (value: string | undefined, isArabic: boolean): string => {
  const date = value ? new Date(value.replace(/^(\d{4})(\d{2})(\d{2})T.*$/, '$1-$2-$3')) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(isArabic ? 'ar-EG-u-ca-gregory-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

/* ---------- service search and filters (C06 provides, C05 cards consume) ---------- */

export type SnFilters = { q: string; sector: string; audience: string };
type SnFilterContext = SnFilters & { report: (id: string, visible: boolean | null) => void };
const FilterContext = createContext<SnFilterContext | null>(null);

/** Case-insensitive, and tolerant of Arabic diacritics and hamza forms */
const normalise = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

export const SnFilterProvider = ({
  filters,
  onCount,
  children,
}: {
  filters: SnFilters;
  onCount: (count: number) => void;
  children: ReactNode;
}): JSX.Element => {
  const [cards, setCards] = useState<Record<string, boolean>>({});
  const report = useCallback((id: string, visible: boolean | null) => {
    setCards((previous) => {
      if (visible !== null && previous[id] === visible) return previous;
      const next = { ...previous };
      if (visible === null) delete next[id];
      else next[id] = visible;
      return next;
    });
  }, []);
  useEffect(() => {
    onCount(Object.values(cards).filter(Boolean).length);
  }, [cards, onCount]);
  const value = useMemo(() => ({ ...filters, report }), [filters, report]);
  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
};

/* ---------- service card, used by C05 (directory) and C07 (audience panel) ---------- */

export const SnServiceCard = ({
  service,
  cta,
  compact,
}: {
  service: SnService;
  cta?: SnField;
  compact?: boolean;
}): JSX.Element => {
  const t = useT();
  const editing = useEditing();
  const filters = useContext(FilterContext);
  const id = useId();
  const audience = service.audience?.value || '';
  const sector = service.sector?.targetItem?.key?.value || '';
  const text = normalise(`${plain(service.title)} ${plain(service.summary)}`);
  const visible =
    !filters ||
    ((!filters.q || text.includes(normalise(filters.q))) &&
      (!filters.sector || filters.sector === sector) &&
      (!filters.audience || filters.audience === audience));
  const report = filters?.report;

  useEffect(() => {
    report?.(id, visible);
  }, [report, id, visible]);
  useEffect(() => () => report?.(id, null), [report, id]);

  return (
    <article className="sn-card sn-service" hidden={!visible && !editing}>
      {!compact && audience && <p className="sn-tag">{t(`audience.${audience}`)}</p>}
      <ContentSdkText tag="h3" id={`${id}t`} field={service.title?.jsonValue} editable={false} />
      <ContentSdkText tag="p" field={service.summary?.jsonValue} editable={false} />
      <SnAnchor
        href={`/services/${service.key?.value || ''}`}
        className="sn-more sn-stretch"
        id={`${id}c`}
        aria-labelledby={`${id}c ${id}t`}
      >
        {plain(cta) || t('cta.viewService')}
        <SnArrow />
      </SnAnchor>
    </article>
  );
};
