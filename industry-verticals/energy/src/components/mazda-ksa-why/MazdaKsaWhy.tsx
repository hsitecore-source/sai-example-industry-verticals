import { JSX } from 'react';
import { Field, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { MazdaKsaFeatureFields, mazdaKsaItems } from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Title: Field<string>;
  Intro: Field<string>;
  Features: unknown;
}

export type MazdaKsaWhyProps = ComponentProps & {
  fields: Fields;
};

/** "Why choose Bupa": a heading and a card per reason */
export const Default = (props: MazdaKsaWhyProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-why ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA Why</span>
      </div>
    );
  }

  const features = mazdaKsaItems<MazdaKsaFeatureFields>(fields.Features);

  return (
    <section
      className={`component mazda-ksa mazda-ksa-section mazda-ksa-why ${styles ?? ''}`}
      id={id}
    >
      <div className="mazda-ksa-wrap">
        <div className="mazda-ksa-section__head">
          <ContentSdkText tag="h2" className="mazda-ksa-section__title" field={fields.Title} />
          <ContentSdkText tag="p" className="mazda-ksa-section__intro" field={fields.Intro} />
        </div>
        <div className="mazda-ksa-why__grid">
          {features.map((feature) => (
            <div key={feature.id} className="mazda-ksa-why__card">
              <span className="mazda-ksa-icon-circle">
                <MazdaKsaIcon name={feature.fields.Icon?.value} size={28} />
              </span>
              <ContentSdkText
                tag="h3"
                className="mazda-ksa-why__title"
                field={feature.fields.Title}
              />
              <ContentSdkText
                tag="p"
                className="mazda-ksa-why__text"
                field={feature.fields.Description}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
