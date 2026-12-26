import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  RichText as ContentSdkRichText,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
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
  SnValue,
  useT,
} from '../non-sitecore/sitecorenationShared';

type Sector = {
  id: string;
  key: SnValue;
  title: SnField;
  summary: SnField;
  body: SnField<Field<string>>;
  icon: SnField<ImageField>;
  image: SnField<ImageField>;
  imageAlt: SnValue;
  servicesLink: SnField<LinkField>;
  /** The sector's own page; until it exists the cards link to the section on /sectors */
  pageRef?: SnValue;
};

export type SitecoreNationSectorCardsProps = ComponentProps & {
  /** Datasource: the folder of Sector items */
  fields: SnDatasource<{ children?: { results?: Sector[] } }>;
};

const useSectors = (props: SitecoreNationSectorCardsProps) =>
  (props.fields?.data?.datasource?.children?.results || []).filter((item) => item.key?.value);

/** C08 Teaser (Home): one card per sector, linking to its own page */
export const Default = (props: SitecoreNationSectorCardsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const sectors = useSectors(props);
  const t = useT();
  if (!sectors.length) return <SnEmptyHint name="SitecoreNation Sector Cards" />;

  return (
    <section className={`component sitecorenation sn-sectors ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('nav.sectors')}</h2>
        <div className="sn-grid">
          {sectors.map((sector) => (
            <article key={sector.id} className="sn-card sn-sector">
              <SnImage
                field={sector.image}
                alt={sector.imageAlt?.value}
                className="sn-sector__photo"
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              />
              <div className="sn-sector__text">
                <SnImage field={sector.icon} className="sn-sector__icon" sizes="48px" />
                <h3 id={`sn-sector-${sector.id}`}>{plain(sector.title)}</h3>
                <p>{plain(sector.summary)}</p>
                <SnAnchor
                  href={`/sectors${sector.pageRef?.value ? '/' : '#'}${sector.key?.value}`}
                  className="sn-more sn-stretch"
                  id={`sn-sector-link-${sector.id}`}
                  aria-labelledby={`sn-sector-link-${sector.id} sn-sector-${sector.id}`}
                >
                  {t('cta.exploreSector')}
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

/** C08 Detail (/sectors): one anchored section per sector; with links to the sector page and its services */
export const Detail = (props: SitecoreNationSectorCardsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const sectors = useSectors(props);
  const t = useT();
  if (!sectors.length) return <SnEmptyHint name="SitecoreNation Sector Cards" />;

  return (
    <div className={`component sitecorenation sn-sector-details ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        {sectors.map((sector) => {
          const services = linkTarget(sector.servicesLink);
          return (
            <section key={sector.id} id={sector.key?.value} className="sn-sector-detail">
              <SnImage
                field={sector.image}
                alt={sector.imageAlt?.value}
                className="sn-sector-detail__photo"
                sizes="(min-width: 768px) 50vw, 100vw"
              />
              <div>
                <SnImage field={sector.icon} className="sn-sector__icon" sizes="48px" />
                <ContentSdkText tag="h2" field={sector.title?.jsonValue} editable={false} />
                <ContentSdkRichText className="sn-rich" field={sector.body?.jsonValue} />
                <div className="sn-buttons">
                  {sector.pageRef?.value && (
                    <SnAnchor
                      href={`/sectors/${sector.key?.value}`}
                      className="sn-button"
                      aria-label={`${t('cta.exploreSector')}: ${plain(sector.title)}`}
                    >
                      {t('cta.exploreSector')}
                    </SnAnchor>
                  )}
                  {services && (
                    <SnAnchor href={services} className="sn-button sn-button--secondary">
                      {t('cta.viewServicesInSector')}
                    </SnAnchor>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
