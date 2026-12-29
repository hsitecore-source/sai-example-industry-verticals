import { FormEvent, JSX, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ComponentProps } from 'lib/component-props';
import { SnEmptyHint, SnTargets, useEditing, useT } from '../non-sitecore/sitecorenationShared';
import {
  KINDS,
  pickedHits,
  popularSearches,
  SnPick,
  SnPopular,
  SnSearchCard,
  SnSearchSettings,
  sourceId,
  useSiteSearch,
} from '../non-sitecore/sitecorenationSearch';

export type SitecoreNationSiteSearchProps = ComponentProps & {
  fields: {
    data?: {
      /** Search Profile, which personalisation can swap: popular searches and recommended entries */
      datasource?: (SnSearchSettings & { recommended?: SnTargets<SnPick> }) | null;
      /** Site Settings, which holds the search source */
      settings?: SnSearchSettings | null;
    };
  };
};

const EMPTY = { q: '', type: '', sector: '', audience: '' };
type Filters = typeof EMPTY;
const KEYS = Object.keys(EMPTY) as (keyof Filters)[];
const SECTORS = ['roads', 'land', 'maritime'];
const AUDIENCES = ['public', 'business', 'contractor'];
const PAGE = 12;

const readAddress = (): Filters => {
  const query = new URLSearchParams(window.location.search);
  return KEYS.reduce((all, key) => ({ ...all, [key]: query.get(key) || '' }), EMPTY);
};

/** Search over services, news, sectors, places and alerts; the state lives in the address */
export const Default = (props: SitecoreNationSiteSearchProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const profile = props.fields?.data?.datasource;
  const searchIndexId = sourceId(props.fields?.data?.settings) || sourceId(profile);
  const t = useT();
  const editing = useEditing();
  const { asPath } = useRouter();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [text, setText] = useState('');
  const [size, setSize] = useState(PAGE);
  const search = useSiteSearch(searchIndexId, filters, size);

  // The page is static, so the address is read after hydration, and again when the header search changes it
  useEffect(() => {
    const next = readAddress();
    setFilters(next);
    setText(next.q);
    setSize(PAGE);
  }, [asPath]);

  if (!searchIndexId || editing) return <SnEmptyHint name="SitecoreNation Site Search" />;

  const update = (next: Filters) => {
    setFilters(next);
    setSize(PAGE);
    const query = new URLSearchParams(window.location.search);
    KEYS.forEach((key) => (next[key] ? query.set(key, next[key]) : query.delete(key)));
    const address = query.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${address ? `?${address}` : ''}`
    );
  };
  const pick = (q: string) => {
    setText(q);
    update({ ...EMPTY, q });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    update({ ...filters, q: text.trim() });
  };

  const { enabled, total, isLoading, isSuccess, isError, counts } = search;
  const recommended = pickedHits(profile?.recommended);
  const isRecommended = (key: string) => recommended.some((item) => item.Key === key);
  // Recommended entries move up only when they match the search; a leading alert keeps its place
  const lead = search.results[0]?.Kind === 'alert' ? 1 : 0;
  const rest = search.results.slice(lead);
  const results = [
    ...search.results.slice(0, lead),
    ...recommended.flatMap((item) => rest.filter((hit) => hit.Key === item.Key)),
    ...rest.filter((hit) => !isRecommended(hit.Key)),
  ];
  const kinds = counts('type');
  const none = enabled && isSuccess && !total;
  const option = (key: string, label: string, all: Record<string, number>) => (
    <option key={key} value={key}>
      {all[key] ? `${label} (${all[key]})` : label}
    </option>
  );

  return (
    <section className={`component sitecorenation sn-find ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <form role="search" className="sn-search__form" onSubmit={submit}>
          <div className="sn-quick__form">
            <div className="sn-field">
              <label htmlFor="sn-find-q">{t('find.label')}</label>
              <input
                id="sn-find-q"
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
          </div>
          {enabled && (
            <>
              <div className="sn-find__kinds" role="group" aria-label={t('find.type')}>
                {['', ...KINDS].map((kind) => (
                  <button
                    key={kind || 'all'}
                    type="button"
                    className="sn-chip"
                    aria-pressed={filters.type === kind}
                    disabled={!!kind && filters.type !== kind && !kinds[kind]}
                    onClick={() => update({ ...filters, type: kind })}
                  >
                    {kind ? t(`find.kind.${kind}`) : t('find.allTypes')}
                    {kind && kinds[kind] ? ` (${kinds[kind]})` : ''}
                  </button>
                ))}
              </div>
              <div className="sn-find__selects">
                <div className="sn-field">
                  <label htmlFor="sn-find-sector">{t('search.sector')}</label>
                  <select
                    id="sn-find-sector"
                    value={filters.sector}
                    onChange={(event) => update({ ...filters, sector: event.target.value })}
                  >
                    <option value="">{t('search.allSectors')}</option>
                    {SECTORS.map((key) => option(key, t(`sector.${key}`), counts('sector')))}
                  </select>
                </div>
                <div className="sn-field">
                  <label htmlFor="sn-find-audience">{t('search.audience')}</label>
                  <select
                    id="sn-find-audience"
                    value={filters.audience}
                    onChange={(event) => update({ ...filters, audience: event.target.value })}
                  >
                    <option value="">{t('search.allAudiences')}</option>
                    {AUDIENCES.map((key) => option(key, t(`audience.${key}`), counts('audience')))}
                  </select>
                </div>
                <button
                  type="button"
                  className="sn-button sn-button--secondary"
                  disabled={!filters.type && !filters.sector && !filters.audience}
                  onClick={() => update({ ...EMPTY, q: filters.q })}
                >
                  {t('search.reset')}
                </button>
              </div>
            </>
          )}
        </form>

        <p className="sn-search__count" role="status">
          {!enabled
            ? ''
            : isError
              ? t('find.error')
              : none
                ? filters.q
                  ? t('find.none', { query: filters.q })
                  : t('find.count', { count: 0 })
                : isLoading && !results.length
                  ? t('find.loading')
                  : t('find.count', { count: total })}
        </p>

        {none && <p className="sn-find__tip">{t('find.tip')}</p>}
        {!enabled && recommended.length > 0 && (
          <div className="sn-find__recommended">
            <h2>{t('find.recommended')}</h2>
            <ul className="sn-find__hits">
              {recommended.map((hit) => (
                <li key={hit.Key}>
                  <SnSearchCard hit={hit} level={3} />
                </li>
              ))}
            </ul>
          </div>
        )}
        {(!enabled || none) && <SnPopular terms={popularSearches(profile)} onPick={pick} />}

        {enabled && results.length > 0 && (
          <ul className="sn-find__hits" aria-busy={isLoading}>
            {results.map((hit) => (
              <li key={hit.Key}>
                <SnSearchCard hit={hit} recommended={isRecommended(hit.Key)} />
              </li>
            ))}
          </ul>
        )}
        {enabled && total > results.length && results.length > 0 && (
          <button
            type="button"
            className="sn-button sn-button--secondary sn-find__more"
            disabled={isLoading}
            onClick={() => setSize(size + PAGE)}
          >
            {t('find.more')}
          </button>
        )}
      </div>
    </section>
  );
};
