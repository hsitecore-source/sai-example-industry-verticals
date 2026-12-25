import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnService,
  SnServiceCard,
  SnTarget,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationServiceCardProps = ComponentProps & {
  fields: SnDatasource<{ ctaOverride: SnField; service: SnTarget<SnService> }>;
};

const Card = (props: SitecoreNationServiceCardProps & { compact?: boolean }): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const card = props.fields?.data?.datasource;
  const service = card?.service?.targetItem;
  if (!service) return <SnEmptyHint name="SitecoreNation Service Card" />;
  return (
    <div className={`component sitecorenation sn-service-slot ${styles ?? ''}`} id={id}>
      <SnServiceCard service={service} cta={card?.ctaOverride} compact={props.compact} />
    </div>
  );
};

/** C05: one service; the Card Copy datasource can override the button label (Test 1) */
export const Default = (props: SitecoreNationServiceCardProps): JSX.Element => <Card {...props} />;
export const Compact = (props: SitecoreNationServiceCardProps): JSX.Element => (
  <Card {...props} compact />
);
