import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebImage,
  DebLink,
  DebList,
  DebText,
  FieldLink,
  Hint,
  Picture,
  Section,
  SectionHead,
} from '../non-sitecore/debShared';

type Feature = { id: string; title?: DebText; text?: DebText; image?: DebImage; link?: DebLink };
type FeatureFields = {
  title?: DebText;
  intro?: DebText;
  tone?: DebText;
  children?: DebList<Feature>;
};
export type DebFeatureCirclesProps = ComponentProps & { fields: DebDatasource<FeatureFields> };

/** Three to six items: round photos, or a blue line above each heading when there is no picture */
export const Default = (props: DebFeatureCirclesProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="DEB Feature Circles" />;
  return (
    <Section params={props.params} tone={data.tone?.jsonValue?.value?.trim()}>
      <SectionHead title={data.title?.jsonValue} intro={data.intro?.jsonValue} />
      <ul className="deb-circles">
        {data.children?.results?.map((item) => (
          <li key={item.id}>
            <Picture field={item.image?.jsonValue} />
            <ContentSdkText tag="h3" field={item.title?.jsonValue} />
            <ContentSdkText tag="p" field={item.text?.jsonValue} />
            <FieldLink field={item.link?.jsonValue} className="deb-link" />
          </li>
        ))}
      </ul>
    </Section>
  );
};
