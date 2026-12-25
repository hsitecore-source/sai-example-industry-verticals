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
import { mazdaKsaLines, useMazdaKsaLabels } from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Title: Field<string>;
  Subtitle: Field<string>;
  FirstTitle: Field<string>;
  FirstItems: Field<string>;
  SecondTitle: Field<string>;
  SecondItems: Field<string>;
  Image: ImageField;
  AppStoreLink: LinkField;
  GooglePlayLink: LinkField;
}

export type MazdaKsaAppProps = ComponentProps & {
  fields: Fields;
};

/** A list of services, one per line; in Pages the whole field stays editable as text */
const ServiceList = ({
  title,
  items,
  isEditing,
}: {
  title: Field<string>;
  items: Field<string>;
  isEditing: boolean;
}) => (
  <div className="mazda-ksa-app__list">
    <ContentSdkText tag="h3" className="mazda-ksa-app__list-title" field={title} />
    {isEditing ? (
      <ContentSdkText tag="div" className="mazda-ksa-app__list-edit" field={items} />
    ) : (
      <ul>
        {mazdaKsaLines(items).map((line) => (
          <li key={line}>
            <MazdaKsaIcon name="check" size={18} strokeWidth={2.4} />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

/** Mazda KSA app promotion: member and decision-maker services, store badges and a phone */
export const Default = (props: MazdaKsaAppProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const { isEditing, label } = useMazdaKsaLabels();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-app ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA App</span>
      </div>
    );
  }

  const stores = [
    {
      field: fields.AppStoreLink,
      icon: 'apple',
      small: label('mazda_ksa_app_store'),
      big: 'App Store',
    },
    {
      field: fields.GooglePlayLink,
      icon: 'play',
      small: label('mazda_ksa_google_play'),
      big: 'Google Play',
    },
  ];

  return (
    <section
      className={`component mazda-ksa mazda-ksa-section mazda-ksa-app ${styles ?? ''}`}
      id={id}
    >
      <div className="mazda-ksa-wrap mazda-ksa-app__inner">
        <div className="mazda-ksa-app__copy">
          <ContentSdkText tag="h2" className="mazda-ksa-section__title" field={fields.Title} />
          <ContentSdkText tag="p" className="mazda-ksa-section__intro" field={fields.Subtitle} />
          <div className="mazda-ksa-app__lists">
            <ServiceList
              title={fields.FirstTitle}
              items={fields.FirstItems}
              isEditing={isEditing}
            />
            <ServiceList
              title={fields.SecondTitle}
              items={fields.SecondItems}
              isEditing={isEditing}
            />
          </div>
          <div className="mazda-ksa-app__stores">
            {stores.map(({ field, icon, small, big }) =>
              field?.value?.href || isEditing ? (
                <ContentSdkLink key={icon} field={field} className="mazda-ksa-store-badge">
                  {!isEditing && (
                    <>
                      <MazdaKsaIcon name={icon} size={26} />
                      <span className="mazda-ksa-store-badge__text">
                        <small>{small}</small>
                        <strong>{big}</strong>
                      </span>
                    </>
                  )}
                </ContentSdkLink>
              ) : null
            )}
          </div>
        </div>

        <div className="mazda-ksa-app__visual">
          {fields.Image?.value?.src || isEditing ? (
            <ContentSdkImage field={fields.Image} className="mazda-ksa-app__image" />
          ) : (
            // A simple phone drawn in CSS until an app screenshot is picked
            <div className="mazda-ksa-phone" aria-hidden="true">
              <div className="mazda-ksa-phone__screen">
                <span className="mazda-ksa-phone__bar" />
                <span className="mazda-ksa-phone__card" />
                <span className="mazda-ksa-phone__row" />
                <span className="mazda-ksa-phone__row" />
                <span className="mazda-ksa-phone__row mazda-ksa-phone__row--short" />
                <span className="mazda-ksa-phone__grid">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
