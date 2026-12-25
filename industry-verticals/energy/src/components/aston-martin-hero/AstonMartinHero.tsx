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
  AstonMartinEmptyHint,
  hasImage,
  hasLink,
  hasText,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

interface Fields {
  PreTitle: Field<string>;
  Title: Field<string>;
  CtaLink: LinkField;
  Image: ImageField;
  MobileImage: ImageField;
}

export type AstonMartinHeroProps = ComponentProps & {
  fields: Fields;
};

/** Full-bleed vehicle hero: pre-title, title and one CTA over a desktop / mobile background image */
export const Default = (props: AstonMartinHeroProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useAstonMartinEditing();

  if (!fields) return <AstonMartinEmptyHint name="Aston Martin Hero" id={id} className={styles} />;

  return (
    <section className={`component aston-martin am-hero ${styles ?? ''}`} id={id}>
      <div className="am-hero__media">
        <ContentSdkImage
          field={fields.Image}
          className="am-hero__image am-hero__image--desktop"
          priority
        />
        {(hasImage(fields.MobileImage) || editing) && (
          <ContentSdkImage
            field={fields.MobileImage}
            className="am-hero__image am-hero__image--mobile"
          />
        )}
      </div>
      <div className="am-hero__inner">
        <div className="am-hero__text">
          {(hasText(fields.PreTitle) || editing) && (
            <ContentSdkText tag="div" className="am-hero__pre-title" field={fields.PreTitle} />
          )}
          {(hasText(fields.Title) || editing) && (
            <ContentSdkText tag="h1" className="am-hero__title" field={fields.Title} />
          )}
        </div>
        {(hasLink(fields.CtaLink) || editing) && (
          <div className="am-hero__ctas">
            <ContentSdkLink field={fields.CtaLink} className="am-btn am-btn--dark" />
          </div>
        )}
      </div>
    </section>
  );
};
