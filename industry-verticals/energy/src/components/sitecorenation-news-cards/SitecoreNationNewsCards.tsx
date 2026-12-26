import { JSX } from 'react';
import { ImageField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  formatDate,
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
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';

type News = {
  id: string;
  slug: SnValue;
  title: SnField;
  summary: SnField;
  date: SnValue;
  image: SnField<ImageField>;
  imageAlt: SnValue;
  sector?: SnTarget<{ key: SnValue }>;
};

export type SitecoreNationNewsCardsProps = ComponentProps & {
  /** Datasource: the folder of News items */
  fields: SnDatasource<{ children?: { results?: News[] } }>;
};

const Cards = (props: SitecoreNationNewsCardsProps & { latest?: boolean }): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const { isArabic } = useRoute();
  const sector = usePageSector();
  const news = (props.fields?.data?.datasource?.children?.results || [])
    .filter(
      (item) => item.slug?.value && (!sector || item.sector?.targetItem?.key?.value === sector)
    )
    .sort((a, b) => (b.date?.value || '').localeCompare(a.date?.value || ''))
    .slice(0, props.latest ? 3 : undefined);
  if (!news.length) return <SnEmptyHint name="SitecoreNation News Cards" />;
  const Heading = props.latest ? 'h3' : 'h2';

  return (
    <section className={`component sitecorenation sn-news ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        {props.latest && <h2>{t('nav.news')}</h2>}
        <div className={news.length === 1 ? 'sn-news__single' : 'sn-grid'}>
          {news.map((item) => (
            <article key={item.id} className="sn-card sn-story">
              <SnImage
                field={item.image}
                alt={item.imageAlt?.value}
                className="sn-story__photo"
                sizes="(min-width: 768px) 50vw, 100vw"
              />
              <div className="sn-story__text">
                <p className="sn-meta">
                  <time>{formatDate(item.date?.value, isArabic)}</time>
                </p>
                <Heading id={`sn-news-${item.id}`}>{plain(item.title)}</Heading>
                <p>{plain(item.summary)}</p>
                <SnAnchor
                  href={`/news/${item.slug?.value}`}
                  className="sn-more sn-stretch"
                  id={`sn-news-link-${item.id}`}
                  aria-labelledby={`sn-news-link-${item.id} sn-news-${item.id}`}
                >
                  {t('cta.readMore')}
                  <SnArrow />
                </SnAnchor>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

/** C14: news index (newest first); Latest shows three stories on Home, or the sector's own on a sector page */
export const Default = (props: SitecoreNationNewsCardsProps): JSX.Element => <Cards {...props} />;
export const Latest = (props: SitecoreNationNewsCardsProps): JSX.Element => (
  <Cards {...props} latest />
);
