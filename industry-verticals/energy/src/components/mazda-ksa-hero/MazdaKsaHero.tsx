import { JSX } from 'react';
import {
  Field,
  ImageField,
  Link as ContentSdkLink,
  LinkField,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaKsaProductFields,
  mazdaKsaItems,
  useMazdaKsaLabels,
} from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Heading: Field<string>;
  Subheading: Field<string>;
  CtaLink: LinkField;
  Image: ImageField;
  Products: unknown;
}

export type MazdaKsaHeroProps = ComponentProps & {
  fields: Fields;
};

/** Blue hero with the headline on one side and a card per product (Corporate, Munshaat, Family, Helpers) */
export const Default = (props: MazdaKsaHeroProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const { isEditing } = useMazdaKsaLabels();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-hero ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA Hero</span>
      </div>
    );
  }

  const products = mazdaKsaItems<MazdaKsaProductFields>(fields.Products);
  const hasImage = !!fields.Image?.value?.src;

  return (
    <section className={`component mazda-ksa mazda-ksa-hero ${styles ?? ''}`} id={id}>
      {(hasImage || isEditing) && (
        <div className="mazda-ksa-hero__media">
          <ContentSdkImage field={fields.Image} className="mazda-ksa-hero__image" />
        </div>
      )}
      <div className="mazda-ksa-wrap mazda-ksa-hero__inner">
        <div className="mazda-ksa-hero__copy">
          <ContentSdkText tag="h1" className="mazda-ksa-hero__title" field={fields.Heading} />
          <ContentSdkText tag="p" className="mazda-ksa-hero__lead" field={fields.Subheading} />
          {(fields.CtaLink?.value?.href || isEditing) && (
            <ContentSdkLink field={fields.CtaLink} className="mazda-ksa-btn mazda-ksa-btn--light">
              {!isEditing && (
                <>
                  <span>{fields.CtaLink.value.text}</span>
                  <MazdaKsaIcon
                    name="arrow"
                    size={18}
                    strokeWidth={2}
                    className="mazda-ksa-flip-rtl"
                  />
                </>
              )}
            </ContentSdkLink>
          )}
        </div>

        <div className="mazda-ksa-hero__products">
          {products.map((product) => (
            <article key={product.id} className="mazda-ksa-product">
              <div className="mazda-ksa-product__body">
                {product.fields.Logo?.value?.src || isEditing ? (
                  <ContentSdkImage
                    field={product.fields.Logo}
                    className="mazda-ksa-product__logo"
                  />
                ) : (
                  <div className="mazda-ksa-product__brand">
                    <ContentSdkText
                      tag="span"
                      className="mazda-ksa-product__brand-name"
                      field={product.fields.Brand}
                    />
                    <ContentSdkText
                      tag="span"
                      className="mazda-ksa-product__name"
                      field={product.fields.Name}
                    />
                  </div>
                )}
                <ContentSdkText
                  tag="p"
                  className="mazda-ksa-product__text"
                  field={product.fields.Description}
                />
              </div>
              <ContentSdkLink field={product.fields.CtaLink} className="mazda-ksa-product__cta">
                {!isEditing && (
                  <>
                    <span>{product.fields.CtaLink?.value?.text}</span>
                    <MazdaKsaIcon
                      name="arrow"
                      size={18}
                      strokeWidth={2}
                      className="mazda-ksa-flip-rtl"
                    />
                  </>
                )}
              </ContentSdkLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
