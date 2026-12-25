import { JSX } from 'react';
import {
  Field,
  Link as ContentSdkLink,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaKsaLinkFields,
  mazdaKsaItems,
  useMazdaKsaLabels,
} from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Copyright: Field<string>;
  Note: Field<string>;
  Links: unknown;
  SocialLinks: unknown;
}

export type MazdaKsaFooterProps = ComponentProps & {
  fields: Fields;
};

/** Navy footer: legal and help links, the regulator note, social icons and copyright */
export const Default = (props: MazdaKsaFooterProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const { isEditing, label } = useMazdaKsaLabels();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-footer ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA Footer</span>
      </div>
    );
  }

  const links = mazdaKsaItems<MazdaKsaLinkFields>(fields.Links);
  const socials = mazdaKsaItems<MazdaKsaLinkFields>(fields.SocialLinks);

  return (
    <footer className={`component mazda-ksa mazda-ksa-footer ${styles ?? ''}`} id={id}>
      <div className="mazda-ksa-wrap">
        <ul className="mazda-ksa-footer__links">
          {links.map((item) => (
            <li key={item.id}>
              <ContentSdkLink field={item.fields.Link} />
            </li>
          ))}
        </ul>

        <div className="mazda-ksa-footer__bottom">
          <div className="mazda-ksa-footer__legal">
            <ContentSdkText tag="p" className="mazda-ksa-footer__note" field={fields.Note} />
            <ContentSdkText
              tag="p"
              className="mazda-ksa-footer__copyright"
              field={fields.Copyright}
            />
          </div>
          {socials.length > 0 && (
            <ul className="mazda-ksa-footer__social" aria-label={label('mazda_ksa_follow_us')}>
              {socials.map((item) => (
                <li key={item.id}>
                  <ContentSdkLink
                    field={item.fields.Link}
                    className="mazda-ksa-footer__social-link"
                    aria-label={item.fields.Link?.value?.text}
                  >
                    {!isEditing && <MazdaKsaIcon name={item.fields.Icon?.value} size={18} />}
                  </ContentSdkLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
};
