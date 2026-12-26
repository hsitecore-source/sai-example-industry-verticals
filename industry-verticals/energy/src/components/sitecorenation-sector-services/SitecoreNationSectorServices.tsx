import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  SnDatasource,
  SnEmptyHint,
  SnService,
  SnServiceCard,
  usePageSector,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationSectorServicesProps = ComponentProps & {
  /** Datasource: the folder of Service items */
  fields: SnDatasource<{ children?: { results?: SnService[] } }>;
};

/** C19: every service that belongs to the sector of the current page */
export const Default = (props: SitecoreNationSectorServicesProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const sector = usePageSector();
  const services = (props.fields?.data?.datasource?.children?.results || []).filter(
    (item) => item.key?.value && item.sector?.targetItem?.key?.value === sector
  );
  if (!services.length) return <SnEmptyHint name="SitecoreNation Sector Services" />;

  return (
    <section
      className={`component sitecorenation sn-sector-services ${styles ?? ''}`}
      id={id || 'services'}
    >
      <div className="sn-container">
        <h2>{t('sector.services')}</h2>
        <div className="sn-grid">
          {services.map((service) => (
            <SnServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
};
