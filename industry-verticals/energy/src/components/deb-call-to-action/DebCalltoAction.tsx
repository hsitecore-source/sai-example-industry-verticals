import { JSX } from 'react';
import { Field, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Actions, Hint, Section } from '../non-sitecore/debShared';

export type DebCallToActionProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Text?: Field<string>;
    PrimaryLink?: LinkField;
    SecondaryLink?: LinkField;
  };
};

export const Default = (props: DebCallToActionProps): JSX.Element => {
  const { fields, params } = props;
  if (!fields?.Headline) return <Hint name="DEB Call to Action" />;
  return (
    <Section params={params} tone="blue">
      <ContentSdkText tag="h2" field={fields.Headline} />
      <ContentSdkText tag="p" className="deb-intro" field={fields.Text} />
      <Actions primary={fields.PrimaryLink} secondary={fields.SecondaryLink} />
    </Section>
  );
};
