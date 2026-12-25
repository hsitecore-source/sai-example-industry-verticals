import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaEmptyHint,
  hasImage,
  hasLink,
  hasText,
  useMazdaEditing,
} from '../non-sitecore/mazdaShared';

interface Fields {
  PreTitle: Field<string>;
  Title: Field<string>;
  CtaLink: LinkField;
  Image: ImageField;
  MobileImage: ImageField;
}

export type MazdaHeroProps = ComponentProps & {
  fields: Fields;
};

/** Full-bleed vehicle hero: pre-title, title and one CTA over a desktop / mobile background image */
export const Default = (props: MazdaHeroProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useMazdaEditing();

  if (!fields) return <MazdaEmptyHint name="Mazda Hero" id={id} className={styles} />;

  return (
    <section className={`component mazda mazda-hero ${styles ?? ''}`} id={id}>
      <div className="mazda-hero__media">
        <ContentSdkImage
          field={fields.Image}
          className="mazda-hero__image mazda-hero__image--desktop"
          priority
        />
        {(hasImage(fields.MobileImage) || editing) && (
          <ContentSdkImage
            field={fields.MobileImage}
            className="mazda-hero__image mazda-hero__image--mobile"
          />
        )}
      </div>
      <div className="mazda-hero__inner">
        <div className="mazda-hero__text">
          {(hasText(fields.PreTitle) || editing) && (
            <ContentSdkText tag="div" className="mazda-hero__pre-title" field={fields.PreTitle} />
          )}
          {(hasText(fields.Title) || editing) && (
            <ContentSdkText tag="h1" className="mazda-hero__title" field={fields.Title} />
          )}
        </div>
        {(hasLink(fields.CtaLink) || editing) && (
          <div className="mazda-hero__ctas">
            <ContentSdkLink field={fields.CtaLink} className="mazda-btn mazda-btn--dark" />
          </div>
        )}
      </div>
    </section>
  );
};
