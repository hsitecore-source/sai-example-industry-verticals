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

type Layout = 'default' | 'photo' | 'centred';

const PageHero = ({
  fields,
  params,
  layout,
}: DebPageHeroProps & { layout: Layout }): JSX.Element => {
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
  const hasPhoto = !!fields.Image?.value?.src;
  // Full photo without a photo falls back to the default layout
  const look = layout === 'photo' && !hasPhoto ? 'default' : layout;
  const className = `component deb deb-hero is-blue ${look === 'default' ? '' : `is-${look}`} ${params.styles ?? ''}`;
  const id = params.RenderingIdentifier || undefined;
  if (look === 'photo')
    return (
      <section className={className} id={id}>
        <div className="deb-hero__wide">
          <Picture field={fields.Image} priority />
        </div>
        {copy}
        {card && <Picture field={card.image} className="deb-hero__card" />}
      </section>
    );
  return (
    <section className={className} id={id}>
      {look === 'centred' || fields.Compact?.value || !hasPhoto ? (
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

export const Default = (props: DebPageHeroProps): JSX.Element => (
  <PageHero {...props} layout="default" />
);
/** Photo to the edges of the screen, text on the blue side. On a phone the photo comes first. */
export const FullPhoto = (props: DebPageHeroProps): JSX.Element => (
  <PageHero {...props} layout="photo" />
);
/** Short and text only, whatever the photo and Compact fields say */
export const Centred = (props: DebPageHeroProps): JSX.Element => (
  <PageHero {...props} layout="centred" />
);
