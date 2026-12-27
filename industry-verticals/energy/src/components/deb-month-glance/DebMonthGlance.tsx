import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Hint,
  Money,
  Section,
  SpendingBars,
  SPENT,
  ToolFields,
  useCountry,
  useT,
} from '../non-sitecore/debShared';

export type DebMonthGlanceProps = ComponentProps & { fields?: ToolFields };

export const Default = (props: DebMonthGlanceProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { scale } = useCountry();
  if (!fields?.Title) return <Hint name="DEB Month Glance" />;
  return (
    <Section params={params} tone="lilac">
      <div className="deb-pair">
        <div>
          <ContentSdkText tag="h2" field={fields.Title} />
          <ContentSdkText tag="p" className="deb-intro" field={fields.Intro} />
          <Actions primary={fields.Link} />
        </div>
        <div className="deb-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span>{t('sampleAccount')}</span>
            <span>
              {t('spent')}: <Money value={SPENT * scale} />
            </span>
          </div>
          <SpendingBars />
        </div>
      </div>
    </Section>
  );
};
