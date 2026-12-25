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
  AstonMartinChild,
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinQueryFields,
  hasImage,
  astonMartinChildren,
  useAstonMartinEditing,
  astonMartinLink,
} from '../non-sitecore/astonMartinShared';

type FooterChild = AstonMartinChild<{
  link: AstonMartinGql<LinkField>;
  icon: AstonMartinGql<ImageField>;
}>;

type FooterDatasource = {
  appStoreLink: AstonMartinGql<LinkField>;
  appStoreBadge: AstonMartinGql<ImageField>;
  googlePlayLink: AstonMartinGql<LinkField>;
  googlePlayBadge: AstonMartinGql<ImageField>;
  copyright: AstonMartinGql<Field<string>>;
  disclaimer: AstonMartinGql<Field<string>>;
  distributorLogo: AstonMartinGql<ImageField>;
  children?: { results: FooterChild[] };
};

export type AstonMartinFooterProps = ComponentProps & {
  fields: AstonMartinQueryFields<FooterDatasource>;
};

/** AstonMartin footer: social icons (Aston Martin Social Link children), app badges, legal links (Aston Martin Link children), copyright */
export const Default = (props: AstonMartinFooterProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();

  if (!ds) return <AstonMartinEmptyHint name="Aston Martin Footer" id={id} className={styles} />;

  const children = astonMartinChildren<FooterChild>(ds.children);
  const socials = children.filter((c) => c.template?.name === 'Aston Martin Social Link');
  const legal = children.filter((c) => c.template?.name !== 'Aston Martin Social Link');

  return (
    <footer className={`component aston-martin am-footer ${styles ?? ''}`} id={id}>
      <div className="am-footer__inner">
        <ul className="am-footer__social">
          {socials.map((s) => (
            <li key={s.id}>
              <ContentSdkLink
                field={astonMartinLink(s.link)}
                editable={false}
                aria-label={s.link?.jsonValue?.value?.text}
              >
                <ContentSdkImage field={s.icon?.jsonValue} className="am-footer__social-icon" />
              </ContentSdkLink>
            </li>
          ))}
        </ul>

        <div className="am-footer__apps">
          {(hasImage(ds.appStoreBadge?.jsonValue) || editing) && (
            <ContentSdkLink field={astonMartinLink(ds.appStoreLink)} editable={false}>
              <ContentSdkImage field={ds.appStoreBadge?.jsonValue} className="am-footer__badge" />
            </ContentSdkLink>
          )}
          {(hasImage(ds.googlePlayBadge?.jsonValue) || editing) && (
            <ContentSdkLink field={astonMartinLink(ds.googlePlayLink)} editable={false}>
              <ContentSdkImage field={ds.googlePlayBadge?.jsonValue} className="am-footer__badge" />
            </ContentSdkLink>
          )}
        </div>

        <ul className="am-footer__nav">
          {legal.map((l) => (
            <li key={l.id}>
              <ContentSdkLink field={astonMartinLink(l.link)} />
            </li>
          ))}
        </ul>

        <ContentSdkText tag="p" className="am-footer__copyright" field={ds.copyright?.jsonValue} />
        <ContentSdkText
          tag="p"
          className="am-footer__disclaimer"
          field={ds.disclaimer?.jsonValue}
        />

        {(hasImage(ds.distributorLogo?.jsonValue) || editing) && (
          <ContentSdkImage
            field={ds.distributorLogo?.jsonValue}
            className="am-footer__distributor"
          />
        )}
      </div>
    </footer>
  );
};
