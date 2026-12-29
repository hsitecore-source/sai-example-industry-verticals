import { FormEvent, JSX, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useSearch, useSuggest } from '@sitecore-content-sdk/nextjs/search';
import { ImageField } from '@sitecore-content-sdk/nextjs';
import {
  SnAnchor,
  SnArrow,
  SnField,
  SnTargets,
  SnValue,
  useRoute,
  useT,
} from './sitecorenationShared';

/** One record of the search source (template SitecoreNation Search Entry) */
export type SnSearchHit = {
  Key: string;
  Title: string;
  Summary: string;
  Url: string;
  Kind: string;
  Sector: string;
  Audience: string;
  Image: string;
};

/** Search settings, read from the Site Settings item */
export type SnSearchSettings = { searchSource?: SnValue; popular?: SnValue };

/** A Search Entry picked by an editor, as it comes from a ComponentQuery */
export type SnPick = {
  key: SnValue;
  title: SnValue;
  summary: SnValue;
  url: SnValue;
  kind: SnValue;
  sector: SnValue;
  audience: SnValue;
  image: SnField<ImageField>;
};
export const pickedHits = (picks: SnTargets<SnPick>): SnSearchHit[] =>
  (picks?.targetItems || [])
    .filter((item) => item?.key?.value && item.title?.value)
    .map((item) => ({
      Key: item.key?.value || '',
      Title: item.title?.value || '',
      Summary: item.summary?.value || '',
      Url: item.url?.value || '',
      Kind: item.kind?.value || '',
      Sector: item.sector?.value || '',
      Audience: item.audience?.value || '',
      Image: (item.image?.jsonValue?.value?.src as string) || '',
    }));

export const KINDS = ['service', 'news', 'sector', 'place', 'alert'];
export const sourceId = (settings?: SnSearchSettings | null): string =>
  settings?.searchSource?.value?.trim() || '';
/** One search per line, written by the editor */
export const popularSearches = (settings?: SnSearchSettings | null): string[] =>
  (settings?.popular?.value || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

export const useDebounced = (value: string, delay = 300): string => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
};

export const SearchIcon = (): JSX.Element => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path
      d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.3 15.3 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/** The media library scales the picture: about 20 KB instead of 400 KB */
const thumbnail = (src: string): string => `${src.split('?')[0]}?mw=384`;

/** Result card. The pictures repeat the title, so they are decorative */
export const SnSearchCard = ({
  hit,
  compact,
  level = 2,
  recommended,
  onFollow,
}: {
  hit: SnSearchHit;
  compact?: boolean;
  /** Heading level of the title */
  level?: 2 | 3;
  /** Moved up for this visitor */
  recommended?: boolean;
  onFollow?: () => void;
}): JSX.Element => {
  const t = useT();
  const Title = compact ? 'p' : (`h${level}` as 'h2' | 'h3');
  return (
    <article
      className={`sn-hit ${compact ? 'sn-hit--compact' : ''} ${hit.Kind === 'alert' ? 'is-alert' : ''}`}
    >
      {hit.Image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbnail(hit.Image)} alt="" className="sn-hit__photo" loading="lazy" />
      )}
      <div className="sn-hit__text">
        <p className="sn-hit__meta">
          {recommended && <span className="sn-hit__for-you">{t('find.recommended')}</span>}
          <span className="sn-hit__kind">{t(`find.kind.${hit.Kind}`)}</span>
          {!compact && hit.Sector && <span>{t(`sector.${hit.Sector}`)}</span>}
        </p>
        <Title className="sn-hit__title">
          <SnAnchor href={hit.Url || '/'} className="sn-stretch" onClick={onFollow}>
            {hit.Title}
          </SnAnchor>
        </Title>
        {!compact && <p>{hit.Summary}</p>}
      </div>
    </article>
  );
};

export const SnPopular = ({
  terms,
  onPick,
}: {
  terms: string[];
  onPick: (term: string) => void;
}): JSX.Element | null => {
  const t = useT();
  if (!terms.length) return null;
  return (
    <div className="sn-popular">
      <p>{t('find.popular')}</p>
      <ul>
        {terms.map((term) => (
          <li key={term}>
            <button type="button" className="sn-chip" onClick={() => onPick(term)}>
              {term}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Panel under the header: live results while typing, Enter opens the search page */
export const SnQuickSearch = ({
  settings,
  onClose,
}: {
  settings: SnSearchSettings;
  onClose: () => void;
}): JSX.Element => {
  const t = useT();
  const router = useRouter();
  const { locale, url } = useRoute();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const query = useDebounced(text.trim());
  const searchIndexId = sourceId(settings);
  const ready = query.length > 1;

  const suggest = useSuggest<SnSearchHit>({ searchIndexId, query, locale, enabled: ready });
  const previews = ready ? suggest.previewResults : [];
  // Whole sentences rarely match while typing, so the full search takes over
  const fallback = ready && suggest.status === 'success' && !previews.length;
  const search = useSearch<SnSearchHit>({
    searchIndexId,
    query,
    locale,
    pageSize: 5,
    enabled: fallback,
  });
  const hits = previews.length ? previews : fallback ? search.results : [];
  const failed = suggest.status === 'error' || (fallback && search.isError);
  const settled = fallback ? search.isSuccess : suggest.status === 'success';

  useEffect(() => input.current?.focus(), []);

  const open = (term: string) => {
    onClose();
    router.push(`${url('/search')}?q=${encodeURIComponent(term)}`, undefined, { locale: false });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (text.trim()) open(text.trim());
  };

  return (
    <div className="sn-container sn-quick">
      <form role="search" className="sn-quick__form" onSubmit={submit}>
        <div className="sn-field">
          <label htmlFor="sn-quick-q">{t('find.label')}</label>
          <input
            ref={input}
            id="sn-quick-q"
            type="search"
            autoComplete="off"
            placeholder={t('find.hint')}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <button type="submit" className="sn-button">
          {t('find.submit')}
        </button>
      </form>
      <p className="sn-quick__status" role="status">
        {!ready
          ? ''
          : failed
            ? t('find.error')
            : settled && !hits.length
              ? t('find.none', { query })
              : ''}
      </p>
      {hits.length > 0 && (
        <ul className="sn-quick__hits">
          {hits.slice(0, 5).map((hit) => (
            <li key={hit.Key}>
              <SnSearchCard hit={hit} compact onFollow={onClose} />
            </li>
          ))}
        </ul>
      )}
      {hits.length > 0 ? (
        <SnAnchor
          href={`/search?q=${encodeURIComponent(query)}`}
          className="sn-more"
          onClick={onClose}
        >
          {t('find.seeAll')}
          <SnArrow />
        </SnAnchor>
      ) : (
        <SnPopular terms={popularSearches(settings)} onPick={open} />
      )}
    </div>
  );
};

type Filters = { q: string; type: string; sector: string; audience: string };
const FACETS = { type: 'Kind', sector: 'Sector', audience: 'Audience' } as const;

/** Search results for the current filters, with the count of every option */
export const useSiteSearch = (searchIndexId: string, filters: Filters, pageSize: number) => {
  const { locale } = useRoute();
  const { type, sector, audience } = filters;
  // The hook searches again when this object changes, so it must keep its identity
  const facet = useMemo(() => {
    const chosen = { type, sector, audience };
    return {
      all: true,
      fields: (Object.keys(FACETS) as (keyof typeof FACETS)[])
        .filter((key) => chosen[key])
        .map((key) => ({
          name: FACETS[key],
          filters: [{ operator: 'eq' as const, value: chosen[key] }],
        })),
    };
  }, [type, sector, audience]);
  const enabled = !!(filters.q || type || sector || audience);
  const search = useSearch<SnSearchHit>({
    searchIndexId,
    query: filters.q,
    locale,
    facet,
    pageSize,
    enabled,
    keepPreviousData: true,
  });
  // A result pinned by the editor ignores the filters and is missing from the counts
  const matches = (hit: SnSearchHit): boolean =>
    (!type || hit.Kind === type) &&
    (!sector || hit.Sector === sector) &&
    (!audience || hit.Audience === audience);
  const results = search.results.filter(matches);
  const total = Math.max(0, search.total - (search.results.length - results.length));
  const counts = (key: keyof typeof FACETS): Record<string, number> => {
    const all: Record<string, number> = Object.fromEntries(
      (search.facets || [])
        .find((item) => item.name === FACETS[key])
        ?.value.map((option) => [String(option.text), option.count]) || []
    );
    search.results.forEach((hit) => {
      const value = hit[FACETS[key]];
      if (value && !all[value]) all[value] = 1;
    });
    return all;
  };
  return { ...search, results, total, enabled, counts };
};
