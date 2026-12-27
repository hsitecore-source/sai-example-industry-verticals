import { ChangeEvent, JSX, ReactNode, useCallback, useSyncExternalStore } from 'react';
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
import { amount, CountryKey, dialPaths, Line } from './debMath';

/* ---------- field shapes returned by the ComponentQueries ---------- */

export type DebValue = { value?: string } | null | undefined;
export type DebJson<T> = { jsonValue?: T } | null | undefined;
export type DebText = DebJson<Field<string>>;
export type DebImage = DebJson<ImageField>;
export type DebLink = DebJson<LinkField>;
export type DebDatasource<T> = { data?: { datasource?: T | null } };
export type DebList<T> = { results?: T[] } | null | undefined;
export type DebLinkItem = { id: string; link?: DebLink; group?: DebText; key?: DebText };
/** Fields of the shared Tool template */
export type ToolFields = { Title?: Field<string>; Intro?: Field<string>; Link?: LinkField };

type Raw = Record<string, DebValue & { jsonValue?: ImageField }>;

/* ---------- records: one copy per page, read from the theme, header and footer renderings ---------- */

export type Country = {
  key: CountryKey;
  name: string;
  currency: string;
  savingsRate: number;
  scale: number;
};
export type Card = {
  key: string;
  name: string;
  bestFor: string;
  benefit: string;
  points: number;
  cashback: number;
  lounge: number;
  fee: Record<CountryKey, number>;
  image?: ImageField;
  tone: string;
};
export type Loan = {
  key: string;
  name: string;
  rate: Record<CountryKey, number>;
  maxMonths: number;
  minAmount: number;
  maxAmount: number;
  defaultAmount: number;
};
export type Offer = {
  key: string;
  title: string;
  summary: string;
  terms: string;
  cta: string;
  address: string;
  countries: string[];
  start: string;
  end: string;
  image?: ImageField;
};
export type Branch = {
  key: string;
  name: string;
  city: string;
  address: string;
  hours: string;
  services: string[];
  country: string;
};
export type Partner = {
  key: string;
  name: string;
  type: string;
  benefit: string;
  card: string;
  symbol?: ImageField;
};
export type Transaction = {
  key: string;
  name: string;
  category: string;
  amount: number;
  day: number;
};
export type Catalog = {
  countries: Country[];
  cards: Card[];
  loans: Loan[];
  offers: Offer[];
  branches: Branch[];
  partners: Partner[];
  transactions: Transaction[];
  previewDate: string;
};

type Node = {
  componentName?: string;
  fields?: { data?: { datasource?: Record<string, unknown> | null } };
  placeholders?: Record<string, Node[]>;
};

const text = (field: DebValue): string => (field?.value ?? '').toString().trim();
const num = (field: DebValue): number => Number(text(field)) || 0;
const words = (field: DebValue): string[] =>
  text(field)
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
const image = (field: Raw[string]): ImageField | undefined =>
  field?.jsonValue?.value?.src ? field.jsonValue : undefined;
const rows = (folder: unknown): Raw[] =>
  (folder as { targetItem?: { children?: { results?: Raw[] } } | null } | null)?.targetItem
    ?.children?.results || [];
const perCountry = (item: Raw, name: string): Record<CountryKey, number> => ({
  ae: num(item[`${name}AE`]),
  eg: num(item[`${name}EG`]),
  sa: num(item[`${name}SA`]),
});

const readCatalog = (root: unknown): Catalog => {
  const found: Record<string, unknown> = {};
  const visit = (nodes: Node[]) =>
    nodes.forEach((node) => {
      if (/^Deb(Theme|Header|Footer)$/.test(node.componentName || ''))
        Object.assign(found, node.fields?.data?.datasource);
      Object.values(node.placeholders || {}).forEach(visit);
    });
  Object.values((root as Node | null)?.placeholders || {}).forEach(visit);
  return {
    countries: rows(found.countries).map((item) => ({
      key: text(item.key) as CountryKey,
      name: text(item.name),
      currency: text(item.currency),
      savingsRate: num(item.savingsRate),
      scale: num(item.scale) || 1,
    })),
    cards: rows(found.cards).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      bestFor: text(item.bestFor),
      benefit: text(item.benefit),
      points: num(item.points),
      cashback: num(item.cashback),
      lounge: num(item.lounge),
      fee: perCountry(item, 'fee'),
      image: image(item.image),
      tone: text(item.tone),
    })),
    loans: rows(found.loans).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      rate: perCountry(item, 'rate'),
      maxMonths: num(item.maxMonths),
      minAmount: num(item.minAmount),
      maxAmount: num(item.maxAmount),
      defaultAmount: num(item.defaultAmount),
    })),
    offers: rows(found.offers).map((item) => ({
      key: text(item.key),
      title: text(item.title),
      summary: text(item.summary),
      terms: text(item.terms),
      cta: text(item.cta),
      address: text(item.address),
      countries: words(item.countries),
      start: text(item.start),
      end: text(item.end),
      image: image(item.image),
    })),
    branches: rows(found.branches).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      city: text(item.city),
      address: text(item.address),
      hours: text(item.hours),
      services: words(item.services),
      country: text(item.country),
    })),
    partners: rows(found.partners).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      type: text(item.type),
      benefit: text(item.benefit),
      card: text(item.card),
      symbol: image(item.symbol),
    })),
    transactions: rows(found.transactions).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      category: text(item.category),
      amount: num(item.amount),
      day: num(item.day),
    })),
    previewDate: text(found.previewDate as DebValue),
  };
};

const cache = new WeakMap<object, Catalog>();
export const useCatalog = (): Catalog => {
  const { page } = useSitecore();
  const route = page.layout?.sitecore?.route;
  if (!route) return readCatalog(null);
  let catalog = cache.get(route);
  if (!catalog) {
    catalog = readCatalog(route);
    cache.set(route, catalog);
  }
  return catalog;
};
/** Name of the page item: card and loan pages are named after their record's key */
export const usePageName = (): string => useSitecore().page.layout?.sitecore?.route?.name || '';

/* ---------- visitor choices, shared by every component and kept for this visit ---------- */

type Choices = { country?: CountryKey; compare?: string[]; done?: boolean[] };
const STORE = 'deb';
const EMPTY: Choices = {};
let choices: Choices | null = null;
const listeners = new Set<() => void>();
const readChoices = (): Choices => {
  if (!choices) {
    try {
      choices = JSON.parse(window.sessionStorage.getItem(STORE) || '{}') as Choices;
    } catch {
      choices = {};
    }
  }
  return choices;
};
export const setChoices = (change: Partial<Choices>): void => {
  choices = { ...readChoices(), ...change };
  try {
    window.sessionStorage.setItem(STORE, JSON.stringify(choices));
  } catch {
    // Storage can be blocked: the choice still holds until the page is left
  }
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
/** The server always renders the defaults; the visitor's own choices are applied after loading */
export const useChoices = (): Choices => useSyncExternalStore(subscribe, readChoices, () => EMPTY);

const FALLBACK: Record<'ae' | 'sa', Country> = {
  ae: { key: 'ae', name: '', currency: 'AED', savingsRate: 4, scale: 1 },
  sa: { key: 'sa', name: '', currency: 'SAR', savingsRate: 4, scale: 1 },
};
/** The chosen country. English opens on the UAE and Arabic on KSA. */
export const useCountry = (): Country => {
  const { countries } = useCatalog();
  const { isArabic } = useRoute();
  const { country } = useChoices();
  const first = isArabic ? 'sa' : 'ae';
  return (
    countries.find((item) => item.key === (country || first)) ||
    countries.find((item) => item.key === first) ||
    FALLBACK[first]
  );
};

const never = () => () => {};
const readToday = (): string => new Date().toISOString().slice(0, 10);
/**
 * Offers for the country and date. The editor and preview use the theme's preview date. Stored pages do
 * too, because they can be older than today; the visitor's own date is applied after loading.
 */
export const useOffers = (): Offer[] => {
  const { offers, previewDate } = useCatalog();
  const { page } = useSitecore();
  const country = useCountry();
  const today = useSyncExternalStore(never, readToday, () => previewDate);
  const date = page.mode.isNormal ? today : previewDate;
  return offers.filter(
    (offer) => offer.countries.includes(country.key) && offer.start <= date && date <= offer.end
  );
};

/* ---------- language, links and formatting ---------- */

const LOCALE = /^\/(ar-EG|ar-SA|en)(?=\/|\?|#|$)/i;
export const stripLocale = (path: string): string => {
  const bare = path.replace(LOCALE, '');
  return bare.startsWith('/') ? bare : `/${bare}`;
};
export const useRoute = () => {
  const { page } = useSitecore();
  const { defaultLocale } = useRouter();
  const locale = page.locale || defaultLocale || 'en';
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

/** Dictionary phrase. Keys are stored as deb.<key>. */
export const useT = () => {
  const i18n = useI18n();
  return useCallback(
    (key: string, values?: Record<string, string | number>): string => {
      const phrase = (i18n.t as (k: string[]) => string)([`deb.${key}`]) || key;
      return Object.entries(values || {}).reduce(
        (result, [name, value]) => result.replace(`{${name}}`, String(value)),
        phrase
      );
    },
    [i18n]
  );
};

export const linkTarget = (field?: LinkField): string => {
  const value = field?.value;
  if (!value) return '';
  const query = (value.querystring || '').toString().replace(/^\?/, '');
  const anchor = (value.anchor || '').toString().replace(/^#/, '');
  let href = value.linktype === 'anchor' ? '' : (value.href || '').trim();
  if (/^https?:\/\/$/i.test(href)) return '';
  if (query && !href.includes('?')) href = `${href}?${query}`;
  if (anchor && !href.includes('#')) href = `${href}#${anchor}`;
  return href;
};

/** Amounts, rates and Latin names stay left to right inside Arabic text */
export const Ltr = ({ children }: { children: ReactNode }): JSX.Element => (
  <bdi dir="ltr">{children}</bdi>
);
/** The same for text that goes through a label: invisible isolation marks instead of a tag */
export const isolate = (value: string): string => `\u2066${value}\u2069`;
export const Money = ({ value }: { value: number }): JSX.Element => {
  const { currency } = useCountry();
  return <Ltr>{amount(value, currency)}</Ltr>;
};

/* ---------- building blocks ---------- */

export const useEditing = (): boolean => useSitecore().page.mode.isEditing;
export const Hint = ({ name }: { name: string }): JSX.Element | null =>
  useEditing() ? (
    <div className="component deb deb-hint">
      <span className="is-empty-hint">{name}</span>
    </div>
  ) : null;

export const Anchor = ({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<
  JSX.IntrinsicElements['a'],
  'href' | 'ref'
>): JSX.Element => {
  const { url } = useRoute();
  return (
    <Link href={url(href)} locale={false} {...rest}>
      {children}
    </Link>
  );
};
/** Link field as a button. An empty optional link shows nothing. */
export const FieldLink = ({
  field,
  className = 'deb-button',
}: {
  field?: LinkField;
  className?: string;
}): JSX.Element | null => {
  const href = linkTarget(field);
  const label = field?.value?.text;
  if (!href || !label) return null;
  return (
    <Anchor href={href} className={className}>
      {label}
    </Anchor>
  );
};
export const Actions = ({
  primary,
  secondary,
}: {
  primary?: LinkField;
  secondary?: LinkField;
}): JSX.Element | null =>
  linkTarget(primary) || linkTarget(secondary) ? (
    <div className="deb-actions">
      <FieldLink field={primary} />
      <FieldLink field={secondary} className="deb-button is-second" />
    </div>
  ) : null;

/** Alt text comes from the media item, one per language. Pass alt="" only for decoration. */
export const Picture = ({
  field,
  alt,
  className,
  priority,
}: {
  field?: ImageField;
  alt?: string;
  className?: string;
  priority?: boolean;
}): JSX.Element | null => {
  const value = field?.value;
  if (!value?.src) return null;
  return (
    <ContentSdkImage
      field={{
        value: {
          src: value.src,
          alt: alt ?? (value.alt || '').toString(),
          width: value.width || 1200,
          height: value.height || 800,
        },
      }}
      editable={false}
      className={className}
      priority={priority}
      unoptimized
    />
  );
};

type Params = { styles?: string; RenderingIdentifier?: string };
export const Section = ({
  params,
  tone = '',
  id,
  children,
}: {
  params: Params;
  tone?: string;
  id?: string;
  children: ReactNode;
}): JSX.Element => (
  <section
    className={`component deb deb-section ${tone ? `is-${tone}` : ''} ${params.styles ?? ''}`}
    id={params.RenderingIdentifier || id || undefined}
  >
    <div>{children}</div>
  </section>
);
export const SectionHead = ({
  title,
  intro,
}: {
  title?: Field<string>;
  intro?: Field<string>;
}): JSX.Element => (
  <div className="deb-head">
    <ContentSdkText tag="h2" field={title} />
    <ContentSdkText tag="p" className="deb-intro" field={intro} />
  </div>
);

export const Chips = <T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  value?: T;
  onChange: (value: T) => void;
}): JSX.Element => (
  <div className="deb-chips" role="group" aria-label={label}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export const Slider = ({
  id,
  label,
  output,
  spoken,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  output: ReactNode;
  /** The value as a screen reader says it */
  spoken: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}): JSX.Element => (
  <div className="deb-slider">
    <label htmlFor={id}>{label}</label>
    <output htmlFor={id}>{output}</output>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-valuetext={spoken}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </div>
);

export const Select = ({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}): JSX.Element => (
  <div className="deb-field">
    <label htmlFor={id}>{label}</label>
    <select
      id={id}
      value={value}
      onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

/** The dial: 60 lines around whatever sits in the middle */
export const Disc = ({
  lines,
  mark = null,
  label,
  children,
}: {
  lines: Line[];
  mark?: number | null;
  label: string;
  children: ReactNode;
}): JSX.Element => {
  // Browsers and servers can round the last decimal of a line differently: not worth a warning
  const paths = dialPaths(lines, mark);
  return (
    <div className="deb-disc">
      <svg viewBox="-340 -340 680 680" role="img" aria-label={label}>
        <circle r="332" fill="var(--deb-disc)" />
        <path d={paths.base} stroke="var(--deb-periwinkle)" suppressHydrationWarning />
        <path d={paths.extra} stroke="var(--deb-peach)" suppressHydrationWarning />
        <path d={paths.hand} stroke="#fff" suppressHydrationWarning />
      </svg>
      {children}
    </div>
  );
};

/* ---------- the sample account ---------- */

/** Spending of the sample month, before the country's scale: data/tools.json > dashboard */
export const SPENDING = { home: 4800, food: 3000, travel: 2400, other: 1800 } as const;
export const SPENT = 12000;
const BAR_COLOURS = [
  'var(--deb-blue)',
  'var(--deb-mid)',
  'var(--deb-peach)',
  'var(--deb-navy)',
] as const;
export const categoryLabel = (key: string): string => `cat${key[0].toUpperCase()}${key.slice(1)}`;
export const SpendingBars = (): JSX.Element => {
  const t = useT();
  const { scale } = useCountry();
  return (
    <>
      {Object.entries(SPENDING).map(([key, value], index) => (
        <div className="deb-bar" key={key}>
          <div>
            <span>{t(categoryLabel(key))}</span>
            <span>
              <Money value={value * scale} />
            </span>
          </div>
          <i>
            <b
              style={{
                width: `${(value / SPENDING.home) * 100}%`,
                background: BAR_COLOURS[index],
              }}
            />
          </i>
        </div>
      ))}
    </>
  );
};
