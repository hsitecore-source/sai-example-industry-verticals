import { CSSProperties, JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebList,
  DebText,
  Hint,
  Section,
  SectionHead,
} from '../non-sitecore/debShared';

type StepFields = {
  title?: DebText;
  intro?: DebText;
  children?: DebList<{ id: string; title?: DebText; text?: DebText }>;
};
export type DebStepsProps = ComponentProps & { fields: DebDatasource<StepFields> };

type Layout = 'default' | 'timeline' | 'dial';

/** Height of the arc in px, and how far below its top the arc is at a position from 0 to 1 */
const ARC = 96;
const drop = (at: number): number => ARC * (2 * at - 1) ** 2;

/** Part of the Home dial: lines that stand on the arc, the longest beside the steps */
const DialLines = ({ count }: { count: number }): JSX.Element => (
  <svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 61 }, (_, index) => {
      const at = index / 60;
      const near = Math.min(
        ...Array.from({ length: count }, (__, step) => Math.abs(at - (step + 0.5) / count))
      );
      if (near < 0.034) return null;
      const x = at * 1000;
      const y = 50 + drop(at);
      const length = 12 + 26 * Math.max(0, 1 - near * count * 1.6);
      return <line key={index} x1={x} y1={y} x2={x + (at - 0.5) * length} y2={y - length} />;
    })}
  </svg>
);

const Steps = ({ fields, params, layout }: DebStepsProps & { layout: Layout }): JSX.Element => {
  const data = fields?.data?.datasource;
  if (!data) return <Hint name="DEB Steps" />;
  const steps = data.children?.results || [];
  const list = (
    <ol className={`deb-steps ${layout === 'default' ? '' : `is-${layout}`}`}>
      {steps.map((item, index) => (
        <li
          key={item.id}
          style={
            layout === 'dial'
              ? ({ '--deb-drop': `${drop((index + 0.5) / steps.length)}px` } as CSSProperties)
              : undefined
          }
        >
          <ContentSdkText tag="h3" field={item.title?.jsonValue} />
          <ContentSdkText tag="p" field={item.text?.jsonValue} />
        </li>
      ))}
    </ol>
  );
  return (
    <Section params={params}>
      <SectionHead title={data.title?.jsonValue} intro={data.intro?.jsonValue} />
      {layout === 'dial' ? (
        <div className="deb-arc">
          <DialLines count={steps.length} />
          {list}
        </div>
      ) : (
        list
      )}
    </Section>
  );
};

export const Default = (props: DebStepsProps): JSX.Element => <Steps {...props} layout="default" />;
/** One step below the other on a line */
export const Timeline = (props: DebStepsProps): JSX.Element => (
  <Steps {...props} layout="timeline" />
);
/** Steps on an arc of the dial. On a phone they stand below each other, like Default. */
export const Dial = (props: DebStepsProps): JSX.Element => <Steps {...props} layout="dial" />;
