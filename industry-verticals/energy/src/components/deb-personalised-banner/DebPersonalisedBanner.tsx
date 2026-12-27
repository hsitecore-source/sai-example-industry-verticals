import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Actions, Hint, Picture, Section, useCatalog } from '../non-sitecore/debShared';

export type DebPersonalisedBannerProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Summary?: Field<string>;
    Image?: ImageField;
    Link?: LinkField;
    /** Shows the terms and dates of this offer record */
    OfferKey?: Field<string>;
    Tone?: Field<string>;
  };
};

/** One message at a time. Page versions and the decision table swap its datasource. */
export const Default = (props: DebPersonalisedBannerProps): JSX.Element => {
  const { fields, params } = props;
  const { offers } = useCatalog();
  if (!fields?.Headline) return <Hint name="DEB Personalised Banner" />;
  const offer = offers.find((item) => item.key === fields.OfferKey?.value?.trim());
  return (
    <Section params={params} tone={fields.Tone?.value?.trim()} id="offer">
      <div className="deb-pair">
        <Picture field={fields.Image} className="deb-photo" />
        <div>
          <ContentSdkText tag="h2" field={fields.Headline} />
          <ContentSdkText tag="p" className="deb-intro" field={fields.Summary} />
          {offer && (
            <p className="deb-small" style={{ marginTop: 14 }}>
              {offer.terms}
            </p>
          )}
          <Actions primary={fields.Link} />
        </div>
      </div>
    </Section>
  );
};
