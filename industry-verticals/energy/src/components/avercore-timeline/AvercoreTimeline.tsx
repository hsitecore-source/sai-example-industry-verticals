import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import { AvDatasource, AvValue, Hint, Ltr, Section } from '../non-sitecore/avercoreShared';

type TimelineFields = {
  title?: AvValue;
  children?: { results?: { id: string; year?: AvValue; text?: AvValue }[] };
};
export type AvercoreTimelineProps = ComponentProps & { fields: AvDatasource<TimelineFields> };

export const Default = (props: AvercoreTimelineProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="Avercore Timeline" />;
  return (
    <Section params={props.params} name="timeline" tone="av-stage" title={data.title?.value}>
      <ol>
        {data.children?.results?.map((item) => (
          <li key={item.id}>
            <strong className="av-number">
              <Ltr>{item.year?.value}</Ltr>
            </strong>
            <span>{item.text?.value}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
};
