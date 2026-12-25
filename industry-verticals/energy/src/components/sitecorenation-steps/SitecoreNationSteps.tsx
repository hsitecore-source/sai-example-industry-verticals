import { JSX } from 'react';
import { LinkField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  linkTarget,
  plain,
  SnContext,
  SnEmptyHint,
  SnField,
  SnTarget,
  SnTargets,
  useT,
} from '../non-sitecore/sitecorenationShared';

type Step = { id: string; title: SnField; body: SnField; link: SnField<LinkField> };

export type SitecoreNationStepsProps = ComponentProps & {
  fields: SnContext<{ service: SnTarget<{ steps: SnTargets<Step> }> }>;
};

/** C12: numbered steps; a step with a link (#form) makes its title the link */
export const Default = (props: SitecoreNationStepsProps): JSX.Element | null => {
  const { styles } = props.params;
  const t = useT();
  const steps = props.fields?.data?.contextItem?.service?.targetItem?.steps?.targetItems || [];
  if (!steps.length) return <SnEmptyHint name="SitecoreNation Steps" />;

  return (
    <section className={`component sitecorenation sn-row ${styles ?? ''}`} id="steps">
      <div className="sn-container">
        <h2>{t('label.steps')}</h2>
        <ol className="sn-steps">
          {steps.map((step) => {
            const href = linkTarget(step.link);
            return (
              <li key={step.id}>
                <div>
                  <h3>{href ? <a href={href}>{plain(step.title)}</a> : plain(step.title)}</h3>
                  <p>{plain(step.body)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
