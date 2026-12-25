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
  MazdaEmptyHint,
  hasLink,
  hasText,
  mazdaChecked,
  useMazdaEditing,
} from '../non-sitecore/mazdaShared';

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

export type MazdaSplitProps = ComponentProps & {
  fields: Fields;
};

/**
 * 60/40 split: image beside the text (image right by default, or left), or the image as a
 * full-bleed background with the text panel on the left. LightText switches to white copy.
 */
export const Default = (props: MazdaSplitProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useMazdaEditing();

  if (!fields) return <MazdaEmptyHint name="Mazda Split" id={id} className={styles} />;

  const background = mazdaChecked(fields.BackgroundImage);
  const imageLeft = mazdaChecked(fields.ImageLeft);
  const light = mazdaChecked(fields.LightText);
  const classes = [
    'component mazda mazda-split',
    background ? 'mazda-split--background' : 'mazda-split--side',
    imageLeft ? 'mazda-split--image-left' : 'mazda-split--image-right',
    light ? 'mazda-split--light' : 'mazda-split--dark',
    styles ?? '',
  ].join(' ');

  return (
    <section className={classes} id={id}>
      <div className="mazda-split__media">
        <ContentSdkImage field={fields.Image} className="mazda-split__image" />
      </div>
      <div className="mazda-split__content">
        <div className="mazda-split__content-inner">
          {(hasText(fields.PreTitle) || editing) && (
            <ContentSdkText tag="h3" className="mazda-split__pre-title" field={fields.PreTitle} />
          )}
          <ContentSdkText tag="h2" className="mazda-split__title" field={fields.Title} />
          <ContentSdkRichText className="mazda-split__copy" field={fields.Copy} />
          {(hasLink(fields.CtaLink) || editing) && (
            <ContentSdkLink
              field={fields.CtaLink}
              className={`mazda-btn ${light ? 'mazda-btn--grey' : 'mazda-btn--dark'}`}
            />
          )}
        </div>
      </div>
    </section>
  );
};
