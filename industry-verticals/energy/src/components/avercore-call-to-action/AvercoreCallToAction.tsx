import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { FieldLink, Hint, Picture } from '../non-sitecore/avercoreShared';

export type AvercoreCallToActionProps = ComponentProps & {
  fields?: {
    Title?: Field<string>;
    Text?: Field<string>;
    Link?: LinkField;
    Image?: ImageField;
  };
};

export const Default = (props: AvercoreCallToActionProps): JSX.Element => {
  const { fields, params } = props;
  if (!fields?.Title) return <Hint name="Avercore Call to Action" />;
  return (
    <section
      className={`component avercore av-cta ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <div className="av-container">
        <div>
          <ContentSdkText tag="h2" field={fields.Title} />
          <ContentSdkText tag="p" field={fields.Text} />
          <FieldLink field={fields.Link} />
        </div>
        <Picture field={fields.Image} sizes="(min-width: 900px) 50vw, 100vw" />
      </div>
    </section>
  );
};
