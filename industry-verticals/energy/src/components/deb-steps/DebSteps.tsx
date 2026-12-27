import { JSX } from 'react';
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

export const Default = (props: DebStepsProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="DEB Steps" />;
  return (
    <Section params={props.params}>
      <SectionHead title={data.title?.jsonValue} intro={data.intro?.jsonValue} />
      <ol className="deb-steps">
        {data.children?.results?.map((item) => (
          <li key={item.id}>
            <ContentSdkText tag="h3" field={item.title?.jsonValue} />
            <ContentSdkText tag="p" field={item.text?.jsonValue} />
          </li>
        ))}
      </ol>
    </Section>
  );
};
