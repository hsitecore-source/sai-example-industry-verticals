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

type Layout = 'default' | 'slim' | 'photo';

/** One message at a time. Page versions and the decision table swap its datasource. */
const PersonalisedBanner = ({
  fields,
  params,
  layout,
}: DebPersonalisedBannerProps & { layout: Layout }): JSX.Element => {
  const { offers } = useCatalog();
  if (!fields?.Headline) return <Hint name="DEB Personalised Banner" />;
  const offer = offers.find((item) => item.key === fields.OfferKey?.value?.trim());
  const tone = fields.Tone?.value?.trim();
  if (layout === 'slim')
    return (
      <Section params={params} tone={tone} id="offer">
        <div className="deb-slim">
          <div>
            <ContentSdkText tag="h2" field={fields.Headline} />
            {offer && <p className="deb-small">{offer.terms}</p>}
          </div>
          <Actions primary={fields.Link} />
        </div>
      </Section>
    );
  if (layout === 'photo' && fields.Image?.value?.src)
    return (
      <Section params={params} tone={tone} id="offer">
        <div className="deb-poster is-blue">
          <Picture field={fields.Image} />
          <div>
            <ContentSdkText tag="h2" field={fields.Headline} />
            <ContentSdkText tag="p" className="deb-intro" field={fields.Summary} />
            {offer && <p className="deb-small">{offer.terms}</p>}
            <Actions primary={fields.Link} />
          </div>
        </div>
      </Section>
    );
  return (
    <Section params={params} tone={tone} id="offer">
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

export const Default = (props: DebPersonalisedBannerProps): JSX.Element => (
  <PersonalisedBanner {...props} layout="default" />
);
/** Headline, terms and button in one low bar, no photo */
export const SlimBar = (props: DebPersonalisedBannerProps): JSX.Element => (
  <PersonalisedBanner {...props} layout="slim" />
);
/** Wide photo with the text on its blue side */
export const FullPhoto = (props: DebPersonalisedBannerProps): JSX.Element => (
  <PersonalisedBanner {...props} layout="photo" />
);
