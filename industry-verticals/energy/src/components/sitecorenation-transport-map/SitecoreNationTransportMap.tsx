import { CSSProperties, JSX, useEffect, useMemo, useState } from 'react';
import { ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  linkTarget,
  plain,
  SnAnchor,
  SnArrow,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnImage,
  SnTarget,
  SnValue,
  usePageSector,
  useT,
} from '../non-sitecore/sitecorenationShared';

type Sector = SnTarget<{ key: SnValue; title: SnValue }>;
type MapItem = {
  id: string;
  key: SnValue;
  title: SnField;
  summary: SnField;
  kind: SnValue;
  x: SnValue;
  y: SnValue;
  progress: SnValue;
  image: SnField<ImageField>;
  imageAlt: SnValue;
  link: SnField<LinkField>;
  path: SnValue;
  sector: Sector;
};

export type SitecoreNationTransportMapProps = ComponentProps & {
  /** Datasource: the Map folder, with a folder of places and a folder of routes */
  fields: SnDatasource<{
    children?: { results?: { name: string; children?: { results?: MapItem[] } }[] };
  }>;
};

/** Width and height of the drawing. Place positions are percentages of it, route paths use its units. */
const WIDTH = 1200;
const HEIGHT = 700;
const COAST =
  'M770 0C800 40 842 74 826 122S752 178 764 226 838 262 852 288 884 276 912 288 924 372 892 386 830 384 812 420 752 470 736 506 690 524 704 556 772 566 778 606 744 660 750 700';

const sectorOf = (item: MapItem): string => item.sector?.targetItem?.key?.value || '';

/** Simple marks drawn on a 24 x 24 grid */
const ICONS: Record<string, string> = {
  city: 'M4 20V9l5-3v14M9 20V4l7 3v13M16 20v-8l4 2v6M3 20h18',
  station:
    'M7 4h10a2 2 0 0 1 2 2v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2ZM5 11h14M8 21l2-4M16 21l-2-4',
  port: 'M12 7v13M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 11h8M4 14c1 4 4 6 8 6s7-2 8-6',
  marina: 'M12 3v13M12 5l6 9h-6M10 8l-4 6h4M4 18c2 2 4 2 5.5 0 1.5 2 3.5 2 5 0 1.5 2 3.5 2 5.5 0',
  project: 'M5 20h14M7 20l3-14h4l3 14M8.5 14h7M9.5 10h5',
};

const Drawing = ({ routes, active }: { routes: MapItem[]; active: string }): JSX.Element => (
  <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false">
    <defs>
      <pattern id="sn-waves" width="64" height="32" patternUnits="userSpaceOnUse">
        <path d="M8 16q8-6 16 0t16 0" className="sn-map__wave" />
      </pattern>
    </defs>
    <rect width={WIDTH} height={HEIGHT} className="sn-map__sea" />
    <rect width={WIDTH} height={HEIGHT} fill="url(#sn-waves)" />
    <path d={COAST} className="sn-map__shelf" />
    <path d={`${COAST}H0V0Z`} className="sn-map__land" />
    <path d={COAST} className="sn-map__coast" />
    {/* Highlands in the north-west, dunes in the south-west */}
    <path
      className="sn-map__hills"
      d="M60 210l58-96 40 62 34-48 62 82ZM300 130l48-80 34 50 26-34 50 64ZM330 270l36-58 24 36 20-26 36 48ZM70 330l34-54 24 34 18-24 32 44Z"
    />
    <path
      className="sn-map__ridges"
      d="M118 114l-14 50 22-14 32 26M348 50l-12 44 20-12 26 18M366 212l-10 32 16-10 18 14M104 276l-9 30 14-9 17 13"
    />
    <path
      className="sn-map__dunes"
      d="M60 590q40-30 80 0 30-18 60 0M250 640q50-34 100 0 34-20 68 0M110 660q36-24 72 0M430 560q40-28 80 0M520 640q34-24 68 0"
    />
    {routes.map((route) => {
      const sector = sectorOf(route);
      const path = route.path?.value || '';
      return (
        <g
          key={route.id}
          className={`sn-route sn-route--${sector} ${active && active !== sector ? 'is-dimmed' : ''}`}
        >
          <path d={path} className="sn-route__bed" />
          <path d={path} className="sn-route__line" />
          <circle r="7" className="sn-route__mover">
            <animateMotion dur="14s" repeatCount="indefinite" path={path} />
          </circle>
        </g>
      );
    })}
  </svg>
);

const Progress = ({ value }: { value: number }): JSX.Element => {
  const t = useT();
  return (
    <div className="sn-progress">
      <p>
        <span>{t(value >= 100 ? 'map.complete' : 'map.progress')}</span>
        <strong dir="ltr">{value}%</strong>
      </p>
      <div
        role="progressbar"
        aria-label={t('map.progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <span style={{ inlineSize: `${value}%` }} />
      </div>
    </div>
  );
};

const TransportMap = (
  props: SitecoreNationTransportMapProps & { teaser?: boolean }
): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const pageSector = usePageSector();
  const [filter, setFilter] = useState('');
  const [chosen, setChosen] = useState('');
  const groups = props.fields?.data?.datasource?.children?.results;
  const { places, routes } = useMemo(() => {
    const all = (groups || []).flatMap((group) => group.children?.results || []);
    return {
      places: all.filter((item) => item.x?.value && item.y?.value),
      routes: all.filter((item) => item.path?.value),
    };
  }, [groups]);

  // /map#port-lulwa opens that place. The page is static, so the address is read after hydration
  useEffect(() => {
    const open = () => setChosen(decodeURIComponent(window.location.hash.slice(1)));
    if (window.location.hash) open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  if (!places.length) return <SnEmptyHint name="SitecoreNation Transport Map" />;

  const active = pageSector || filter;
  const shown = places.filter((place) => !active || sectorOf(place) === active);
  const selected = shown.find((place) => place.key?.value === chosen) || shown[0];
  const sectors = Array.from(
    new Map(
      [...routes, ...places].map((item) => [
        sectorOf(item),
        item.sector?.targetItem?.title?.value || '',
      ])
    )
  ).filter(([key]) => key);
  const progress = Number(selected?.progress?.value);
  const target = linkTarget(selected?.link);

  return (
    <section
      className={`component sitecorenation sn-map ${props.teaser ? 'sn-map--teaser' : ''} ${styles ?? ''}`}
      id={id}
    >
      <div className="sn-container">
        <div className="sn-map__head">
          <div>
            <h2>{t(pageSector ? 'map.sectorTitle' : 'map.title')}</h2>
            <p>{t('map.intro')}</p>
          </div>
          {props.teaser && (
            <SnAnchor href="/map" className="sn-more">
              {t('map.openFull')}
              <SnArrow />
            </SnAnchor>
          )}
        </div>
        {!pageSector && (
          <div className="sn-chips" role="group" aria-label={t('search.sector')}>
            {[['', t('search.allSectors')], ...sectors].map(([key, title]) => (
              <button
                key={key || 'all'}
                type="button"
                className="sn-chip"
                data-sector={key || undefined}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {title}
              </button>
            ))}
          </div>
        )}
        <div className="sn-map__layout">
          <div className="sn-map__canvas" dir="ltr">
            <Drawing routes={routes} active={active} />
            {/* The pins repeat the list of places below, which is the keyboard and screen-reader route */}
            <div aria-hidden="true">
              {shown.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  tabIndex={-1}
                  className={`sn-pin sn-pin--${place.kind?.value} ${place === selected ? 'is-selected' : ''}`}
                  data-sector={sectorOf(place)}
                  style={
                    {
                      left: `${Number(place.x?.value)}%`,
                      top: `${Number(place.y?.value)}%`,
                    } as CSSProperties
                  }
                  onClick={() => setChosen(place.key?.value || '')}
                >
                  <span className="sn-pin__mark">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path d={ICONS[place.kind?.value || ''] || ICONS.project} />
                    </svg>
                  </span>
                  <span className="sn-pin__label" dir="auto">
                    {plain(place.title)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          {selected && (
            <article className="sn-card sn-place" aria-live="polite">
              <SnImage
                field={selected.image}
                alt={selected.imageAlt?.value?.trim()}
                className="sn-place__photo"
                sizes="(min-width: 1024px) 33vw, 100vw"
              />
              <div className="sn-place__text">
                <p className="sn-tag">
                  {t(`map.kind.${selected.kind?.value}`)} ·{' '}
                  {selected.sector?.targetItem?.title?.value}
                </p>
                <h3>{plain(selected.title)}</h3>
                <p>{plain(selected.summary)}</p>
                {progress > 0 && <Progress value={Math.min(progress, 100)} />}
                {target && (
                  <SnAnchor
                    href={target}
                    className="sn-more"
                    aria-label={`${t('map.learnMore')}: ${plain(selected.title)}`}
                  >
                    {t('map.learnMore')}
                    <SnArrow />
                  </SnAnchor>
                )}
              </div>
            </article>
          )}
        </div>
        <h3 className="sn-visually-hidden">{t('map.places')}</h3>
        <ul className="sn-map__list">
          {shown.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                data-sector={sectorOf(place)}
                aria-pressed={place === selected}
                onClick={() => setChosen(place.key?.value || '')}
              >
                {plain(place.title)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/** C18: illustrated map of routes, places and projects. A sector page shows only its own sector. */
export const Default = (props: SitecoreNationTransportMapProps): JSX.Element => (
  <TransportMap {...props} />
);
/** Home: the same map with a link to /map */
export const Teaser = (props: SitecoreNationTransportMapProps): JSX.Element => (
  <TransportMap {...props} teaser />
);
