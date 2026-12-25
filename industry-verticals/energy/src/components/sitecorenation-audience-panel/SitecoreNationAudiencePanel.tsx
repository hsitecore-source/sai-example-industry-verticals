import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnService,
  SnServiceCard,
  SnTargets,
  SnValue,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationAudiencePanelProps = ComponentProps & {
  fields: SnDatasource<{
    key: SnValue;
    title: SnField;
    intro: SnField;
    services: SnTargets<SnService>;
  }>;
};

/** C07: title, intro and services of one Panel item; personalisation swaps the panel */
export const Default = (props: SitecoreNationAudiencePanelProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const panel = props.fields?.data?.datasource;
  if (!panel) return <SnEmptyHint name="SitecoreNation Audience Panel" />;

  return (
    <section className={`component sitecorenation sn-panel ${styles ?? ''}`} id={id}>
      <div className="sn-container sn-panel__layout">
        <header>
          <ContentSdkText tag="h2" field={panel.title?.jsonValue} />
          <ContentSdkText tag="p" field={panel.intro?.jsonValue} />
        </header>
        <div className="sn-panel__cards">
          {(panel.services?.targetItems || []).map((service) => (
            <SnServiceCard key={service.id} service={service} compact />
          ))}
        </div>
      </div>
    </section>
  );
};
