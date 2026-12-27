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

const FeatureText = ({ item }: { item: Feature }): JSX.Element => (
  <>
    <ContentSdkText tag="h3" field={item.title?.jsonValue} />
    <ContentSdkText tag="p" field={item.text?.jsonValue} />
    <FieldLink field={item.link?.jsonValue} className="deb-link" />
  </>
);

const LIST = { default: 'deb-circles', cards: 'deb-tiles', rows: 'deb-alternate' } as const;

const FeatureCircles = ({
  layout,
  ...props
}: DebFeatureCirclesProps & { layout: keyof typeof LIST }): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="DEB Feature Circles" />;
  return (
    <Section params={props.params} tone={data.tone?.jsonValue?.value?.trim()}>
      <SectionHead title={data.title?.jsonValue} intro={data.intro?.jsonValue} />
      <ul className={LIST[layout]}>
        {data.children?.results?.map((item) => (
          <li key={item.id}>
            <Picture field={item.image?.jsonValue} />
            {layout === 'default' ? (
              <FeatureText item={item} />
            ) : (
              <div>
                <FeatureText item={item} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
};

/** Three to six items: round photos, or a blue line above each heading when there is no picture */
export const Default = (props: DebFeatureCirclesProps): JSX.Element => (
  <FeatureCircles {...props} layout="default" />
);
/** Boxes with the photo on top */
export const Cards = (props: DebFeatureCirclesProps): JSX.Element => (
  <FeatureCircles {...props} layout="cards" />
);
/** One item per row, photo and text changing sides */
export const Rows = (props: DebFeatureCirclesProps): JSX.Element => (
  <FeatureCircles {...props} layout="rows" />
);
