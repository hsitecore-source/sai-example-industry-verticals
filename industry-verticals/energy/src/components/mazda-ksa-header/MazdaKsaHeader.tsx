'use client';

import { JSX, useState } from 'react';
import clsx from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/router';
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
  MazdaKsaLinkFields,
  mazdaKsaItems,
  useMazdaKsaLabels,
} from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Logo: ImageField;
  LogoLink: LinkField;
  TopLinks: unknown;
  NavLinks: unknown;
  Greeting: Field<string>;
  HelpLink: LinkField;
  StoreLink: LinkField;
  LoginLink: LinkField;
  SearchLink: LinkField;
}

export type MazdaKsaHeaderProps = ComponentProps & {
  fields: Fields;
};

const LANGUAGES = [
  { locale: 'en', short: 'EN', lang: 'en' },
  { locale: 'ar-SA', short: 'AR', lang: 'ar' },
];

/** Shown until a logo image is picked in Pages */
const Wordmark = () => (
  <span className="mazda-ksa-header__wordmark" aria-hidden="true">
    <span>bupa</span>
    <span lang="ar">بوبا</span>
  </span>
);

/** The bupa.com.sa header: utility links, language switch, menu, Help, E-Store and Login */
export const Default = (props: MazdaKsaHeaderProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { arabic, isEditing, label } = useMazdaKsaLabels();
  const router = useRouter();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-header ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA Header</span>
      </div>
    );
  }

  const topLinks = mazdaKsaItems<MazdaKsaLinkFields>(fields.TopLinks);
  const navLinks = mazdaKsaItems<MazdaKsaLinkFields>(fields.NavLinks);
  const hasLogo = !!fields.Logo?.value?.src;
  const logo =
    hasLogo || isEditing ? (
      <ContentSdkImage field={fields.Logo} className="mazda-ksa-header__logo-img" />
    ) : (
      <Wordmark />
    );
  const show = (link?: LinkField) => !!link && (!!link.value?.href || isEditing);

  return (
    <header className={`component mazda-ksa mazda-ksa-header ${styles ?? ''}`} id={id}>
      <div className="mazda-ksa-header__top">
        <div className="mazda-ksa-wrap mazda-ksa-header__top-inner">
          <ul className="mazda-ksa-header__top-links">
            {topLinks.map((item) => (
              <li key={item.id}>
                <ContentSdkLink field={item.fields.Link} />
              </li>
            ))}
          </ul>
          <div className="mazda-ksa-header__langs">
            {LANGUAGES.map(({ locale, short, lang }) => {
              const current = (lang === 'ar') === arabic;
              return isEditing || current ? (
                <span
                  key={lang}
                  className={clsx('mazda-ksa-header__lang', current && 'is-current')}
                  lang={lang}
                >
                  {short}
                </span>
              ) : (
                <Link
                  key={lang}
                  href={router.asPath}
                  locale={locale}
                  className="mazda-ksa-header__lang"
                  lang={lang}
                >
                  {short}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mazda-ksa-wrap mazda-ksa-header__bar">
        <div className="mazda-ksa-header__logo">
          {!isEditing && fields.LogoLink?.value?.href ? (
            <Link
              href={fields.LogoLink.value.href}
              aria-label={fields.LogoLink.value.text || 'Mazda KSA'}
            >
              {logo}
            </Link>
          ) : (
            logo
          )}
        </div>

        <nav
          id="mazda-ksa-header-nav"
          className={clsx('mazda-ksa-header__nav', isMenuOpen && 'is-open')}
          aria-label={label('mazda_ksa_main_nav')}
        >
          <ul>
            {navLinks.map((item) => (
              <li key={item.id}>
                <ContentSdkLink field={item.fields.Link} className="mazda-ksa-header__link" />
              </li>
            ))}
          </ul>
        </nav>

        <div className="mazda-ksa-header__actions">
          {show(fields.HelpLink) && (
            <ContentSdkLink
              field={fields.HelpLink}
              className="mazda-ksa-btn mazda-ksa-btn--ghost mazda-ksa-header__help"
            >
              {!isEditing && (
                <>
                  <span>{fields.HelpLink.value.text}</span>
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
          {show(fields.StoreLink) && (
            <ContentSdkLink
              field={fields.StoreLink}
              className="mazda-ksa-btn mazda-ksa-btn--primary mazda-ksa-header__store"
            >
              {!isEditing && (
                <>
                  <span>{fields.StoreLink.value.text}</span>
                  <MazdaKsaIcon name="store" size={18} strokeWidth={1.8} />
                </>
              )}
            </ContentSdkLink>
          )}
          {show(fields.SearchLink) && (
            <ContentSdkLink
              field={fields.SearchLink}
              className="mazda-ksa-header__icon-btn"
              aria-label={label('mazda_ksa_search')}
            >
              {!isEditing && <MazdaKsaIcon name="search" size={22} strokeWidth={2} />}
            </ContentSdkLink>
          )}
          <div className="mazda-ksa-header__account">
            <MazdaKsaIcon name="user" size={26} />
            <div>
              <ContentSdkText
                tag="span"
                className="mazda-ksa-header__greeting"
                field={fields.Greeting}
              />
              {show(fields.LoginLink) && (
                <ContentSdkLink field={fields.LoginLink} className="mazda-ksa-header__login" />
              )}
            </div>
          </div>
          <button
            type="button"
            className="mazda-ksa-header__icon-btn mazda-ksa-header__toggle"
            aria-expanded={isMenuOpen}
            aria-controls="mazda-ksa-header-nav"
            aria-label={label(isMenuOpen ? 'mazda_ksa_close' : 'mazda_ksa_menu')}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <MazdaKsaIcon name={isMenuOpen ? 'close' : 'menu'} size={24} strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
};
