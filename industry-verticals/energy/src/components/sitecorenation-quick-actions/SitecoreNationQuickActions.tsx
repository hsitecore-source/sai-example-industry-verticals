import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  linkTarget,
  plain,
  SnAnchor,
  SnArrow,
  SnDatasource,
  SnEmptyHint,
  SnLink,
  SnTargets,
  SnValue,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationQuickActionsProps = ComponentProps & {
  fields: SnDatasource<{ key: SnValue; links: SnTargets<SnLink> }>;
};

/** C04: the action links of one Panel item; personalisation swaps the panel */
export const Default = (props: SitecoreNationQuickActionsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const panel = props.fields?.data?.datasource;
  const t = useT();
  if (!panel) return <SnEmptyHint name="SitecoreNation Quick Actions" />;

  return (
    <section className={`component sitecorenation sn-actions ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('label.quickActions')}</h2>
        <ul>
          {(panel.links?.targetItems || []).map((item) => (
            <li key={item.id}>
              <SnAnchor href={linkTarget(item.target) || '/'}>
                <span>{plain(item.label)}</span>
                <SnArrow />
              </SnAnchor>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
