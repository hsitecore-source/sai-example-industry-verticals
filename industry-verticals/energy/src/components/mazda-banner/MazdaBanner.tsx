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
import { MazdaEmptyHint, hasLink, hasText, useMazdaEditing } from '../non-sitecore/mazdaShared';

interface Fields {
  PreTitle: Field<string>;
  Title: Field<string>;
  Copy: Field<string>;
  BackgroundImage: ImageField;
  PrimaryLink: LinkField;
  SecondaryLink: LinkField;
  TertiaryLink?: LinkField;
}

export type MazdaBannerProps = ComponentProps & {
  fields: Fields;
};

/** Full-width banner on a background image: title, copy and up to three buttons */
export const Default = (props: MazdaBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useMazdaEditing();

  if (!fields) return <MazdaEmptyHint name="Mazda Banner" id={id} className={styles} />;

  return (
    <section className={`component mazda mazda-banner ${styles ?? ''}`} id={id}>
      <div className="mazda-banner__media">
        <ContentSdkImage field={fields.BackgroundImage} className="mazda-banner__image" />
      </div>
      <div className="mazda-banner__inner">
        {(hasText(fields.PreTitle) || editing) && (
          <ContentSdkText tag="div" className="mazda-banner__pre-title" field={fields.PreTitle} />
        )}
        <ContentSdkText tag="h1" className="mazda-banner__title" field={fields.Title} />
        {(hasText(fields.Copy) || editing) && (
          <ContentSdkText tag="p" className="mazda-banner__copy" field={fields.Copy} />
        )}
        <div className="mazda-banner__links">
          {(hasLink(fields.PrimaryLink) || editing) && (
            <ContentSdkLink field={fields.PrimaryLink} className="mazda-btn mazda-btn--grey" />
          )}
          {(hasLink(fields.SecondaryLink) || editing) && (
            <ContentSdkLink field={fields.SecondaryLink} className="mazda-btn mazda-btn--grey" />
          )}
          {fields.TertiaryLink && (hasLink(fields.TertiaryLink) || editing) && (
            <ContentSdkLink field={fields.TertiaryLink} className="mazda-btn mazda-btn--grey" />
          )}
        </div>
      </div>
    </section>
  );
};
