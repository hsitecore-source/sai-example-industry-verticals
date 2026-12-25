import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  RichText as ContentSdkRichText,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  AstonMartinEmptyHint,
  hasLink,
  hasText,
  astonMartinChecked,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

interface Fields {
  PreTitle: Field<string>;
  Title: Field<string>;
  Copy: Field<string>;
  CtaLink: LinkField;
  Image: ImageField;
  BackgroundImage: Field<boolean>;
  ImageLeft: Field<boolean>;
  LightText: Field<boolean>;
}

export type AstonMartinSplitProps = ComponentProps & {
  fields: Fields;
};

/**
 * 60/40 split: image beside the text (image right by default, or left), or the image as a
 * full-bleed background with the text panel on the left. LightText switches to white copy.
 */
export const Default = (props: AstonMartinSplitProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useAstonMartinEditing();

  if (!fields) return <AstonMartinEmptyHint name="Aston Martin Split" id={id} className={styles} />;

  const background = astonMartinChecked(fields.BackgroundImage);
  const imageLeft = astonMartinChecked(fields.ImageLeft);
  const light = astonMartinChecked(fields.LightText);
  const classes = [
    'component aston-martin am-split',
    background ? 'am-split--background' : 'am-split--side',
    imageLeft ? 'am-split--image-left' : 'am-split--image-right',
    light ? 'am-split--light' : 'am-split--dark',
    styles ?? '',
  ].join(' ');

  return (
    <section className={classes} id={id}>
      <div className="am-split__media">
        <ContentSdkImage field={fields.Image} className="am-split__image" />
      </div>
      <div className="am-split__content">
        <div className="am-split__content-inner">
          {(hasText(fields.PreTitle) || editing) && (
            <ContentSdkText tag="h3" className="am-split__pre-title" field={fields.PreTitle} />
          )}
          <ContentSdkText tag="h2" className="am-split__title" field={fields.Title} />
          <ContentSdkRichText className="am-split__copy" field={fields.Copy} />
          {(hasLink(fields.CtaLink) || editing) && (
            <ContentSdkLink
              field={fields.CtaLink}
              className={`am-btn ${light ? 'am-btn--grey' : 'am-btn--dark'}`}
            />
          )}
        </div>
      </div>
    </section>
  );
};
