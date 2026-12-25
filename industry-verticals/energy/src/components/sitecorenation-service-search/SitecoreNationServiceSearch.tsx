import { JSX, useCallback, useEffect, useMemo, useState } from 'react';
import { Placeholder } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  SnDatasource,
  SnFilterProvider,
  SnFilters,
  SnValue,
  useEditing,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationServiceSearchProps = ComponentProps & {
  /** Datasource: the folder of Sector items (the sector filter options) */
  fields: SnDatasource<{ children?: { results?: { id: string; key: SnValue; title: SnValue }[] } }>;
};

const EMPTY: SnFilters = { q: '', sector: '', audience: '' };
const KEYS = Object.keys(EMPTY) as (keyof SnFilters)[];
const AUDIENCES = ['public', 'business', 'contractor'];

/** C06: search and filters (AND) over the service cards in its placeholder; state lives in the URL */
export const Default = (props: SitecoreNationServiceSearchProps): JSX.Element => {
  const { styles, RenderingIdentifier: id, DynamicPlaceholderId } = props.params;
  const sectors = (props.fields?.data?.datasource?.children?.results || []).filter(
    (item) => item.key?.value
  );
  const t = useT();
  const editing = useEditing();
  const [filters, setFilters] = useState<SnFilters>(EMPTY);
  const [count, setCount] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  // The page is static, so the URL is read after hydration
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const initial = { ...EMPTY };
    KEYS.forEach((key) => (initial[key] = query.get(key) || ''));
    if (KEYS.some((key) => initial[key])) {
      setFilters(initial);
      setExpanded(!!(initial.sector || initial.audience));
    }
  }, []);

  const update = (next: SnFilters) => {
    setFilters(next);
    const query = new URLSearchParams(window.location.search);
    KEYS.forEach((key) => (next[key] ? query.set(key, next[key]) : query.delete(key)));
    const search = query.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`
    );
  };

  const onCount = useCallback((value: number) => setCount(value), []);
  const active = useMemo(() => KEYS.some((key) => filters[key]), [filters]);

  return (
    <section className={`component sitecorenation sn-search ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <form role="search" className="sn-search__form" onSubmit={(e) => e.preventDefault()}>
          <div className="sn-field sn-search__query">
            <label htmlFor="sn-q">{t('search.placeholder')}</label>
            <input
              id="sn-q"
              type="search"
              value={filters.q}
              onChange={(e) => update({ ...filters, q: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="sn-button sn-button--secondary sn-search__toggle"
            aria-expanded={expanded}
            aria-controls="sn-filters"
            onClick={() => setExpanded(!expanded)}
          >
            {t('search.sector')} / {t('search.audience')}
          </button>
          <div id="sn-filters" className={`sn-search__filters ${expanded ? 'is-open' : ''}`}>
            <div className="sn-field">
              <label htmlFor="sn-sector">{t('search.sector')}</label>
              <select
                id="sn-sector"
                value={filters.sector}
                onChange={(e) => update({ ...filters, sector: e.target.value })}
              >
                <option value="">{t('search.allSectors')}</option>
                {sectors.map((item) => (
                  <option key={item.id} value={item.key?.value}>
                    {item.title?.value}
                  </option>
                ))}
              </select>
            </div>
            <div className="sn-field">
              <label htmlFor="sn-audience">{t('search.audience')}</label>
              <select
                id="sn-audience"
                value={filters.audience}
                onChange={(e) => update({ ...filters, audience: e.target.value })}
              >
                <option value="">{t('search.allAudiences')}</option>
                {AUDIENCES.map((key) => (
                  <option key={key} value={key}>
                    {t(`audience.${key}`)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="sn-button sn-button--secondary"
              disabled={!active}
              onClick={() => update(EMPTY)}
            >
              {t('search.reset')}
            </button>
          </div>
        </form>
        <p className="sn-search__count" role="status">
          {count === null
            ? ''
            : count === 0 && !editing
              ? t('search.noResults')
              : t('search.resultCount', { count })}
        </p>
        <SnFilterProvider filters={filters} onCount={onCount}>
          <div className="sn-grid sn-grid--services">
            <Placeholder
              name={`sn-service-cards-${DynamicPlaceholderId}`}
              rendering={props.rendering}
            />
          </div>
        </SnFilterProvider>
      </div>
    </section>
  );
};
