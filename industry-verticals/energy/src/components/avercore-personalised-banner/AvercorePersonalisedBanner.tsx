import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { FieldLink, Hint, Picture } from '../non-sitecore/avercoreShared';

export type AvercorePersonalisedBannerProps = ComponentProps & {
  fields?: {
    Title?: Field<string>;
    Text?: Field<string>;
    Image?: ImageField;
    Link?: LinkField;
  };
};

/** One message at a time. Decision tables and page variants swap its datasource. */
export const Default = (props: AvercorePersonalisedBannerProps): JSX.Element => {
  const { fields, params } = props;
  if (!fields?.Title) return <Hint name="Avercore Personalised Banner" />;
  return (
    <section
      className={`component avercore av-banner av-stage ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <Picture field={fields.Image} />
      <div className="av-container">
        <div>
          <ContentSdkText tag="h2" field={fields.Title} />
          <ContentSdkText tag="p" field={fields.Text} />
          <FieldLink field={fields.Link} />
        </div>
      </div>
    </section>
  );
};
