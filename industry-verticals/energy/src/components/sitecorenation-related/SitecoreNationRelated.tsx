import { JSX, useMemo } from 'react';
import { useSearch } from '@sitecore-content-sdk/nextjs/search';
import { ComponentProps } from 'lib/component-props';
import {
  SnEmptyHint,
  SnTarget,
  SnTargets,
  SnValue,
  useEditing,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';
import {
  pickedHits,
  SnPick,
  SnSearchCard,
  SnSearchHit,
  SnSearchSettings,
  sourceId,
} from '../non-sitecore/sitecorenationSearch';

type Subject = SnTarget<{ audience?: SnValue; sector: SnTarget<{ key: SnValue }> }>;

export type SitecoreNationRelatedProps = ComponentProps & {
  fields: {
    data?: {
      /** The current page: a service page or a news article */
      contextItem?: { picks?: SnTargets<SnPick>; service?: Subject; news?: Subject } | null;
      /** Site Settings, which holds the search source */
      settings?: SnSearchSettings | null;
    };
  };
};

const MAX = 3;

/** Up to three entries: the editor's picks, then an alert and services of the same sector */
export const Default = (props: SitecoreNationRelatedProps): JSX.Element | null => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const editing = useEditing();
  const { locale, current } = useRoute();
  const page = props.fields?.data?.contextItem;
  const subject = page?.service?.targetItem || page?.news?.targetItem;
  const sector = subject?.sector?.targetItem?.key?.value || '';
  const audience = subject?.audience?.value || '';
  const searchIndexId = sourceId(props.fields?.data?.settings);
  const picks = pickedHits(page?.picks);
  const facet = useMemo(
    () => ({ fields: [{ name: 'Sector', filters: [{ operator: 'eq' as const, value: sector }] }] }),
    [sector]
  );
  const search = useSearch<SnSearchHit>({
    searchIndexId,
    query: '',
    locale,
    facet,
    pageSize: 50,
    enabled: !!searchIndexId && !!sector && picks.length < MAX && !editing,
  });

  // Only service pages and news articles have a subject; the design is shared by every page
  if (!subject) return null;
  if (editing && !picks.length) return <SnEmptyHint name="SitecoreNation Related" />;

  const rank = (hit: SnSearchHit) =>
    hit.Kind === 'alert' ? 0 : audience && hit.Audience === audience ? 1 : 2;
  const matches = search.results
    .filter((hit) => hit.Sector === sector && (hit.Kind === 'service' || hit.Kind === 'alert'))
    .sort((a, b) => rank(a) - rank(b) || a.Key.localeCompare(b.Key));
  const hits = [...picks, ...matches]
    .filter((hit) => hit.Url !== current)
    .filter((hit, index, all) => all.findIndex((other) => other.Key === hit.Key) === index)
    .slice(0, MAX);
  if (!hits.length) return null;

  return (
    <section className={`component sitecorenation sn-related ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('related.title')}</h2>
        <ul className="sn-find__hits">
          {hits.map((hit) => (
            <li key={hit.Key}>
              <SnSearchCard hit={hit} level={3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
