import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  plain,
  SnContext,
  SnEmptyHint,
  SnField,
  SnTarget,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationFeeAndTimeProps = ComponentProps & {
  fields: SnContext<{ service: SnTarget<{ fee: SnField; duration: SnField }> }>;
};

/** C11: the labels stored on the service; a missing value is left out, never inferred */
export const Default = (props: SitecoreNationFeeAndTimeProps): JSX.Element | null => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const service = props.fields?.data?.contextItem?.service?.targetItem;
  const values = [
    { key: 'label.fee', value: plain(service?.fee) },
    { key: 'label.duration', value: plain(service?.duration) },
  ].filter((item) => item.value);
  if (!values.length) return <SnEmptyHint name="SitecoreNation Fee and Time" />;

  return (
    <section className={`component sitecorenation sn-row ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('label.feesAndTime')}</h2>
        <dl className="sn-fee">
          {values.map((item) => (
            <div key={item.key}>
              <dt>{t(item.key)}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
