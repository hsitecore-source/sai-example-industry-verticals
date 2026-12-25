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
  hasLink,
  hasText,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

interface Fields {
  PreTitle: Field<string>;
  Title: Field<string>;
  Copy: Field<string>;
  BackgroundImage: ImageField;
  PrimaryLink: LinkField;
  SecondaryLink: LinkField;
  TertiaryLink?: LinkField;
}

export type AstonMartinBannerProps = ComponentProps & {
  fields: Fields;
};

/** Full-width banner on a background image: title, copy and up to three buttons */
export const Default = (props: AstonMartinBannerProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useAstonMartinEditing();

  if (!fields)
    return <AstonMartinEmptyHint name="Aston Martin Banner" id={id} className={styles} />;

  return (
    <section className={`component aston-martin am-banner ${styles ?? ''}`} id={id}>
      <div className="am-banner__media">
        <ContentSdkImage field={fields.BackgroundImage} className="am-banner__image" />
      </div>
      <div className="am-banner__inner">
        {(hasText(fields.PreTitle) || editing) && (
          <ContentSdkText tag="div" className="am-banner__pre-title" field={fields.PreTitle} />
        )}
        <ContentSdkText tag="h1" className="am-banner__title" field={fields.Title} />
        {(hasText(fields.Copy) || editing) && (
          <ContentSdkText tag="p" className="am-banner__copy" field={fields.Copy} />
        )}
        <div className="am-banner__links">
          {(hasLink(fields.PrimaryLink) || editing) && (
            <ContentSdkLink field={fields.PrimaryLink} className="am-btn am-btn--grey" />
          )}
          {(hasLink(fields.SecondaryLink) || editing) && (
            <ContentSdkLink field={fields.SecondaryLink} className="am-btn am-btn--grey" />
          )}
          {fields.TertiaryLink && (hasLink(fields.TertiaryLink) || editing) && (
            <ContentSdkLink field={fields.TertiaryLink} className="am-btn am-btn--grey" />
          )}
        </div>
      </div>
    </section>
  );
};
