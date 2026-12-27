import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Actions, Hint, Picture, useCatalog } from '../non-sitecore/debShared';

export type DebPageHeroProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Summary?: Field<string>;
    Image?: ImageField;
    PrimaryLink?: LinkField;
    SecondaryLink?: LinkField;
    /** Floats this card over the corner of the photo */
    CardKey?: Field<string>;
    /** Short version without a photo */
    Compact?: Field<boolean>;
  };
};

export const Default = (props: DebPageHeroProps): JSX.Element => {
  const { fields, params } = props;
  const { cards } = useCatalog();
  if (!fields?.Headline) return <Hint name="DEB Page Hero" />;
  const card = cards.find((item) => item.key === fields.CardKey?.value?.trim());
  const copy = (
    <div>
      <ContentSdkText tag="h1" field={fields.Headline} />
      <ContentSdkText tag="p" field={fields.Summary} />
      <Actions primary={fields.PrimaryLink} secondary={fields.SecondaryLink} />
    </div>
  );
  return (
    <section
      className={`component deb deb-hero is-blue ${params.styles ?? ''}`}
      id={params.RenderingIdentifier || undefined}
    >
      {fields.Compact?.value || !fields.Image?.value?.src ? (
        copy
      ) : (
        <div className="deb-pair">
          {copy}
          <div className="deb-hero__photo">
            <Picture field={fields.Image} className="deb-photo" priority />
            {card && <Picture field={card.image} className="deb-hero__card" />}
          </div>
        </div>
      )}
    </section>
  );
};
