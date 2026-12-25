import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  plain,
  SnContext,
  SnEmptyHint,
  SnField,
  SnTarget,
  SnTargets,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationRequirementsProps = ComponentProps & {
  fields: SnContext<{
    service: SnTarget<{ requirements: SnTargets<{ id: string; text: SnField }> }>;
  }>;
};

/** C10: what the visitor needs, in the order set on the service */
export const Default = (props: SitecoreNationRequirementsProps): JSX.Element | null => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const items =
    props.fields?.data?.contextItem?.service?.targetItem?.requirements?.targetItems || [];
  if (!items.length) return <SnEmptyHint name="SitecoreNation Requirements" />;

  return (
    <section className={`component sitecorenation sn-row ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('label.requirements')}</h2>
        <ul className="sn-bullets">
          {items.map((item) => (
            <li key={item.id}>{plain(item.text)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
};
