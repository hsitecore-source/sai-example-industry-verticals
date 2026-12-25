import { JSX, ReactNode, useCallback, useMemo, useSyncExternalStore } from 'react';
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

/* ---------- field shapes returned by the ComponentQueries ---------- */

export type AvValue = { value?: string } | null | undefined;
export type AvImage = { jsonValue?: ImageField } | null | undefined;
type Raw = Record<string, AvValue & { jsonValue?: ImageField; children?: unknown }>;
type Folder = { targetItem?: { children?: { results?: Raw[] } } | null } | null | undefined;
export type AvDatasource<T> = { data?: { datasource?: T | null } };
export type AvLinkItem = {
  id: string;
  link?: { jsonValue?: LinkField };
  group?: AvValue;
};

/* ---------- catalogue: one copy per page, read from the header, theme and footer renderings ---------- */

export type MarketKey = 'ae' | 'sa' | 'eg';
export type Trim = {
  key: string;
  name: string;
  drive: string;
  gearbox: string;
  engine: number;
  cylinders: number;
  power: number;
  torque: number;
  acceleration: number;
  topSpeed: number;
  fuel: number;
  batteryUsable: number;
  range: number;
  acCharging: number;
  dcPeak: number;
  dcTime: number;
  price: Record<MarketKey, number>;
  standard: string[];
  optional: string[];
  model: Model;
};
export type Model = {
  key: string;
  name: string;
  family: string;
  body: string;
  bodyStyle: string;
  powertrain: 'petrol' | 'electric';
  summary: string;
  paint: string;
  length: number;
  width: number;
  height: number;
  wheelbase: number;
  seats: number;
  cargo: number;
  images: Partial<
    Record<'hero' | 'mobile' | 'side' | 'interior' | 'rear' | 'heroSA' | 'heroEG', ImageField>
  >;
  trims: Trim[];
};
export type Market = {
  key: MarketKey;
  name: string;
  currency: string;
  timeZone: string;
  minDeposit: number;
  maxMonths: number;
  rate: number;
};
export type Offer = {
  key: string;
  type: string;
  title: string;
  summary: string;
  terms: string;
  cta: string;
  deposit: number;
  /** null = the country's standard rate */
  rate: number | null;
  months: number;
  final: number;
  models: string[];
  markets: string[];
  start: string;
  end: string;
  image?: ImageField;
};
export type Showroom = {
  key: string;
  name: string;
  city: string;
  address: string;
  market: string;
  schedule: string;
};
export type Catalog = {
  models: Model[];
  future: Model[];
  markets: Market[];
  offers: Offer[];
  showrooms: Showroom[];
  features: { key: string; category: string; description: string }[];
  routes: { name: string; market: string; distance: number }[];
  accessories: { name: string; models: string[] }[];
  previewDate: string;
};

type Node = {
  componentName?: string;
  fields?: { data?: { datasource?: Record<string, unknown> } };
  placeholders?: Record<string, Node[]>;
};

const text = (field: AvValue): string => (field?.value ?? '').toString().trim();
const num = (field: AvValue): number => Number(text(field)) || 0;
const words = (field: AvValue): string[] =>
  text(field)
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
const image = (field: Raw[string]): ImageField | undefined =>
  field?.jsonValue?.value?.src ? field.jsonValue : undefined;
const rows = (folder: unknown): Raw[] => (folder as Folder)?.targetItem?.children?.results || [];

const toModel = (item: Raw): Model => {
  const model: Model = {
    key: text(item.key),
    name: text(item.name),
    family: text(item.family),
    body: text(item.body),
    bodyStyle: text(item.bodyStyle),
    powertrain: text(item.powertrain) === 'electric' ? 'electric' : 'petrol',
    summary: text(item.summary),
    paint: text(item.paint),
    length: num(item.length),
    width: num(item.width),
    height: num(item.height),
    wheelbase: num(item.wheelbase),
    seats: num(item.seats),
    cargo: num(item.cargo),
    images: {
      hero: image(item.hero),
      mobile: image(item.mobile),
      side: image(item.side),
      interior: image(item.interior),
      rear: image(item.rear),
      heroSA: image(item.heroSA),
      heroEG: image(item.heroEG),
    },
    trims: [],
  };
  const trims = (item.trims as unknown as { results?: Raw[] })?.results || [];
  model.trims = trims.map((trim) => ({
    key: text(trim.key),
    name: text(trim.name),
    drive: text(trim.drive),
    gearbox: text(trim.gearbox),
    engine: num(trim.engine),
    cylinders: num(trim.cylinders),
    power: num(trim.power),
    torque: num(trim.torque),
    acceleration: num(trim.acceleration),
    topSpeed: num(trim.topSpeed),
    fuel: num(trim.fuel),
    batteryUsable: num(trim.batteryUsable),
    range: num(trim.range),
    acCharging: num(trim.acCharging),
    dcPeak: num(trim.dcPeak),
    dcTime: num(trim.dcTime),
    price: { ae: num(trim.priceAE), sa: num(trim.priceSA), eg: num(trim.priceEG) },
    standard: words(trim.standard),
    optional: words(trim.optional),
    model,
  }));
  return model;
};

const readCatalog = (root: unknown): Catalog => {
  const found: Record<string, unknown> = {};
  const visit = (nodes: Node[]) =>
    nodes.forEach((node) => {
      if (/^Avercore(Theme|Header|Footer)$/.test(node.componentName || ''))
        Object.assign(found, node.fields?.data?.datasource);
      Object.values(node.placeholders || {}).forEach(visit);
    });
  Object.values((root as Node | null)?.placeholders || {}).forEach(visit);
  return {
    models: rows(found.models).map(toModel),
    future: rows(found.future).map(toModel),
    markets: rows(found.markets).map((item) => ({
      key: text(item.key) as MarketKey,
      name: text(item.name),
      currency: text(item.currency),
      timeZone: text(item.timeZone),
      minDeposit: num(item.minDeposit),
      maxMonths: num(item.maxMonths),
      rate: num(item.rate),
    })),
    offers: rows(found.offers).map((item) => ({
      key: text(item.key),
      type: text(item.type),
      title: text(item.title),
      summary: text(item.summary),
      terms: text(item.terms),
      cta: text(item.cta),
      deposit: num(item.deposit),
      rate: text(item.rate) === '' || text(item.rate) === 'standard' ? null : num(item.rate),
      months: num(item.months),
      final: num(item.final),
      models: words(item.models),
      markets: words(item.markets),
      start: text(item.start),
      end: text(item.end),
      image: image(item.image),
    })),
    showrooms: rows(found.showrooms).map((item) => ({
      key: text(item.key),
      name: text(item.name),
      city: text(item.city),
      address: text(item.address),
      market: text(item.market),
      schedule: text(item.schedule),
    })),
    features: rows(found.features).map((item) => ({
      key: text(item.key),
      category: text(item.category),
      description: text(item.description),
    })),
    routes: rows(found.routes).map((item) => ({
      name: text(item.name),
      market: text(item.market),
      distance: num(item.distance),
    })),
    accessories: rows(found.accessories).map((item) => ({
      name: text(item.name),
      models: words(item.models),
    })),
    previewDate: text(found.previewDate as AvValue),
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
export const allTrims = (models: Model[]): Trim[] => models.flatMap((model) => model.trims);
export const shortName = (model: Model): string => model.name.replace(/^Avercore\s+/, '');
export const trimName = (trim: Trim): string => `${shortName(trim.model)} ${trim.name}`;

/* ---------- visitor choices, shared by every component and kept for this visit ---------- */

type Choices = {
  market?: MarketKey;
  compare?: string[];
  trim?: Record<string, string>;
  offer?: string;
};
const STORE = 'avercore';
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
    const cars = new URLSearchParams(window.location.search).get('cars');
    if (cars) choices = { ...choices, compare: cars.split(',').slice(0, 3) };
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
export const useChoices = (): Choices => useSyncExternalStore(subscribe, readChoices, () => EMPTY);

/** The chosen country. Arabic opens on Egypt and English on the UAE. */
export const useMarket = (): Market => {
  const { markets } = useCatalog();
  const { isArabic } = useRoute();
  const { market } = useChoices();
  const fallback: MarketKey = isArabic ? 'eg' : 'ae';
  return (
    markets.find((item) => item.key === (market || fallback)) || {
      key: fallback,
      name: '',
      currency: isArabic ? 'EGP' : 'AED',
      timeZone: isArabic ? 'Africa/Cairo' : 'Asia/Dubai',
      minDeposit: 20,
      maxMonths: 60,
      rate: 4,
    }
  );
};

const SUGGESTED = [
  ['e5-standard', '5-executive'],
  ['4-coupe-sport', 'e4-sport'],
  ['ex3-standard', 'e5-standard'],
];
export const suggestedPairs = (models: Model[]): Trim[][] =>
  SUGGESTED.map((pair) =>
    pair
      .map((key) => allTrims(models).find((trim) => trim.key === key))
      .filter((trim): trim is Trim => !!trim)
  ).filter((pair) => pair.length > 1);

/** Two or three trims to compare. Falls back to a suggested pair. */
export const useCompared = (): Trim[] => {
  const { models } = useCatalog();
  const { compare } = useChoices();
  return useMemo(() => {
    const chosen = (compare || [])
      .map((key) => allTrims(models).find((trim) => trim.key === key))
      .filter((trim): trim is Trim => !!trim);
    return chosen.length ? chosen : suggestedPairs(models)[0] || [];
  }, [models, compare]);
};

/** The car of a model page. Model pages are named after the model key, for example "e5". */
export const usePageModel = (): Model | undefined => {
  const { page } = useSitecore();
  const { models, future } = useCatalog();
  const name = page.layout?.sitecore?.route?.name;
  return [...models, ...future].find((model) => model.key === name);
};
export const usePageTrim = (): Trim | undefined => {
  const model = usePageModel();
  const { trim } = useChoices();
  return model && (model.trims.find((item) => item.key === trim?.[model.key]) || model.trims[0]);
};

/* ---------- finance ---------- */

export type Plan = { deposit: number; months: number; rate: number; final: number };
export type Quote = {
  deposit: number;
  financed: number;
  final: number;
  profit: number;
  monthly: number;
  total: number;
};
export const quote = (price: number, plan: Plan): Quote => {
  const deposit = (price * plan.deposit) / 100;
  const financed = price - deposit;
  const final = (price * plan.final) / 100;
  const profit = ((financed * plan.rate) / 100) * (plan.months / 12);
  return {
    deposit,
    financed,
    final,
    profit,
    monthly: (financed - final + profit) / plan.months,
    total: price + profit,
  };
};
export const standardPlan = (market: Market): Plan => ({
  deposit: market.minDeposit,
  months: 60,
  rate: market.rate,
  final: 0,
});
export const offerPlan = (offer: Offer, market: Market): Plan => ({
  deposit: offer.deposit,
  months: offer.months,
  rate: offer.rate ?? market.rate,
  final: offer.final,
});
export const monthlyFrom = (trim: Trim, market: Market): number =>
  quote(trim.price[market.key], standardPlan(market)).monthly;

/** Offers for the country and date. The editor and preview use the theme's preview date. */
export const useOffers = (model?: Model): Offer[] => {
  const { offers, previewDate } = useCatalog();
  const { page } = useSitecore();
  const market = useMarket();
  const today = page.mode.isNormal ? new Date().toISOString().slice(0, 10) : '';
  const date = today || previewDate || '2027-02-15';
  return offers.filter(
    (offer) =>
      offer.markets.includes(market.key) &&
      offer.start <= date &&
      date <= offer.end &&
      (!model || offer.models.includes(model.key))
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

/** Dictionary phrase. Keys are stored as av.<key>. */
export const useT = () => {
  const i18n = useI18n();
  return useCallback(
    (key: string, values?: Record<string, string | number>): string => {
      const phrase = (i18n.t as (k: string[]) => string)([`av.${key}`]) || key;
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

export const formatNumber = (value: number, digits = 0): string =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(value);

/** Numbers, units and model names stay left to right inside Arabic text */
export const Ltr = ({ children }: { children: ReactNode }): JSX.Element => (
  <bdi dir="ltr">{children}</bdi>
);
export const Money = ({ value }: { value: number }): JSX.Element => {
  const { currency } = useMarket();
  return (
    <Ltr>
      {currency} {formatNumber(Math.round(value))}
    </Ltr>
  );
};

/* ---------- building blocks ---------- */

export const useEditing = (): boolean => useSitecore().page.mode.isEditing;
export const Hint = ({ name }: { name: string }): JSX.Element | null =>
  useEditing() ? (
    <div className="component avercore av-hint">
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
/** Link field as a button. In the editor an empty link stays selectable. */
export const FieldLink = ({
  field,
  className = 'av-button',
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
export const Picture = ({
  field,
  alt = '',
  className,
  priority,
  sizes = '100vw',
}: {
  field?: ImageField;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}): JSX.Element | null => {
  const value = field?.value;
  if (!value?.src) return null;
  return (
    <ContentSdkImage
      field={{
        value: { src: value.src, alt, width: value.width || 1672, height: value.height || 941 },
      }}
      editable={false}
      className={className}
      priority={priority}
      sizes={sizes}
      unoptimized
    />
  );
};
export const Heading = ({
  field,
  tag = 'h2',
}: {
  field?: Field<string>;
  tag?: 'h1' | 'h2' | 'h3';
}): JSX.Element => <ContentSdkText tag={tag} field={field} />;

export const Section = ({
  params,
  name,
  title,
  intro,
  children,
  tone = '',
  id,
}: {
  params: { styles?: string; RenderingIdentifier?: string };
  name: string;
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  tone?: '' | 'av-stage' | 'av-mist';
  id?: string;
}): JSX.Element => (
  <section
    className={`component avercore av-section av-${name} ${tone} ${params.styles ?? ''}`}
    id={params.RenderingIdentifier || id || undefined}
  >
    <div className="av-container">
      {title && <h2>{title}</h2>}
      {intro && <p className="av-intro">{intro}</p>}
      {children}
    </div>
  </section>
);

export const Chips = <T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
}): JSX.Element => (
  <div className="av-chips" role="group" aria-label={label}>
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
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  output: ReactNode;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}): JSX.Element => (
  <div className="av-slider">
    <label htmlFor={id}>{label}</label>
    <output htmlFor={id}>{output}</output>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ ['--fill' as string]: `${max > min ? ((value - min) / (max - min)) * 100 : 0}%` }}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </div>
);

export const CompareButton = ({ trim }: { trim: Trim }): JSX.Element => {
  const t = useT();
  const { compare = [] } = useChoices();
  const added = compare.includes(trim.key);
  const full = compare.length >= 3 && !added;
  return (
    <button
      type="button"
      className="av-link"
      aria-pressed={added}
      disabled={full}
      onClick={() =>
        setChoices({
          compare: added ? compare.filter((key) => key !== trim.key) : [...compare, trim.key],
        })
      }
    >
      {t(added ? 'removeFromCompare' : 'addToCompare')}
    </button>
  );
};
