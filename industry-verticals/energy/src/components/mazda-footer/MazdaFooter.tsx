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
  MazdaChild,
  MazdaEmptyHint,
  MazdaGql,
  MazdaQueryFields,
  hasImage,
  mazdaChildren,
  useMazdaEditing,
  mazdaLink,
} from '../non-sitecore/mazdaShared';

type FooterChild = MazdaChild<{ link: MazdaGql<LinkField>; icon: MazdaGql<ImageField> }>;

type FooterDatasource = {
  appStoreLink: MazdaGql<LinkField>;
  appStoreBadge: MazdaGql<ImageField>;
  googlePlayLink: MazdaGql<LinkField>;
  googlePlayBadge: MazdaGql<ImageField>;
  copyright: MazdaGql<Field<string>>;
  disclaimer: MazdaGql<Field<string>>;
  distributorLogo: MazdaGql<ImageField>;
  children?: { results: FooterChild[] };
};

export type MazdaFooterProps = ComponentProps & {
  fields: MazdaQueryFields<FooterDatasource>;
};

/** Mazda footer: social icons (Mazda Social Link children), app badges, legal links (Mazda Link children), copyright */
export const Default = (props: MazdaFooterProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();

  if (!ds) return <MazdaEmptyHint name="Mazda Footer" id={id} className={styles} />;

  const children = mazdaChildren<FooterChild>(ds.children);
  const socials = children.filter((c) => c.template?.name === 'Mazda Social Link');
  const legal = children.filter((c) => c.template?.name !== 'Mazda Social Link');

  return (
    <footer className={`component mazda mazda-footer ${styles ?? ''}`} id={id}>
      <div className="mazda-footer__inner">
        <ul className="mazda-footer__social">
          {socials.map((s) => (
            <li key={s.id}>
              <ContentSdkLink
                field={mazdaLink(s.link)}
                editable={false}
                aria-label={s.link?.jsonValue?.value?.text}
              >
                <ContentSdkImage field={s.icon?.jsonValue} className="mazda-footer__social-icon" />
              </ContentSdkLink>
            </li>
          ))}
        </ul>

        <div className="mazda-footer__apps">
          {(hasImage(ds.appStoreBadge?.jsonValue) || editing) && (
            <ContentSdkLink field={mazdaLink(ds.appStoreLink)} editable={false}>
              <ContentSdkImage
                field={ds.appStoreBadge?.jsonValue}
                className="mazda-footer__badge"
              />
            </ContentSdkLink>
          )}
          {(hasImage(ds.googlePlayBadge?.jsonValue) || editing) && (
            <ContentSdkLink field={mazdaLink(ds.googlePlayLink)} editable={false}>
              <ContentSdkImage
                field={ds.googlePlayBadge?.jsonValue}
                className="mazda-footer__badge"
              />
            </ContentSdkLink>
          )}
        </div>

        <ul className="mazda-footer__nav">
          {legal.map((l) => (
            <li key={l.id}>
              <ContentSdkLink field={mazdaLink(l.link)} />
            </li>
          ))}
        </ul>

        <ContentSdkText
          tag="p"
          className="mazda-footer__copyright"
          field={ds.copyright?.jsonValue}
        />
        <ContentSdkText
          tag="p"
          className="mazda-footer__disclaimer"
          field={ds.disclaimer?.jsonValue}
        />

        {(hasImage(ds.distributorLogo?.jsonValue) || editing) && (
          <ContentSdkImage
            field={ds.distributorLogo?.jsonValue}
            className="mazda-footer__distributor"
          />
        )}
      </div>
    </footer>
  );
};
