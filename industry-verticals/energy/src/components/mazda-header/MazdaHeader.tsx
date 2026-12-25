import { JSX, useEffect, useState } from 'react';
import {
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaEmptyHint,
  MazdaGql,
  MazdaMenuChild,
  MazdaMenuLinkChild,
  MazdaQueryFields,
  hasImage,
  hasText,
  mazdaChecked,
  mazdaChildren,
  mazdaLink,
} from '../non-sitecore/mazdaShared';

type HeaderDatasource = {
  logo: MazdaGql<ImageField>;
  logoLink: MazdaGql<LinkField>;
  languageLink: MazdaGql<LinkField>;
  children?: { results: MazdaMenuChild[] };
};

export type MazdaHeaderProps = ComponentProps & {
  fields: MazdaQueryFields<HeaderDatasource>;
};

type MenuLayout = 'vehicles' | 'icons' | 'columns';

/** The flyout layout follows the content: images only = vehicle grid, images + subtitles = icon cards, else link columns */
const layoutOf = (links: MazdaMenuLinkChild[]): MenuLayout => {
  const withImage = links.filter((l) => hasImage(l.image?.jsonValue));
  if (links.length && withImage.length === links.length) {
    return links.some((l) => hasText(l.subtitle?.jsonValue)) ? 'icons' : 'vehicles';
  }
  return 'columns';
};

/** Groups links by their Group field, keeping source order; links without a group join the previous group */
const groupLinks = (links: MazdaMenuLinkChild[]) => {
  const groups: { title: string; links: MazdaMenuLinkChild[] }[] = [];
  links.forEach((link) => {
    const title = link.group?.value?.trim() ?? '';
    const last = groups[groups.length - 1];
    if (last && (title === '' || title === last.title)) last.links.push(link);
    else groups.push({ title, links: [link] });
  });
  return groups;
};

type MergedMenu = { id: string; title: MazdaMenuChild['title']; links: MazdaMenuLinkChild[] };

/**
 * GraphQL `children` returns at most 10 items, so a long menu is stored as consecutive Mazda Menu
 * items with the same Title (e.g. Locations); they are shown as one menu.
 */
const mergeMenus = (menus: MazdaMenuChild[]): MergedMenu[] =>
  menus.reduce<MergedMenu[]>((acc, menu) => {
    const links = mazdaChildren<MazdaMenuLinkChild>(menu.children);
    const last = acc[acc.length - 1];
    const title = menu.title?.jsonValue?.value?.trim();
    if (last && title && last.title?.jsonValue?.value?.trim() === title) last.links.push(...links);
    else acc.push({ id: menu.id, title: menu.title, links });
    return acc;
  }, []);

const Flyout = ({ menu }: { menu: MergedMenu }) => {
  const links = menu.links;
  const layout = layoutOf(links);

  if (layout === 'columns') {
    const groups = groupLinks(links);
    const columns =
      groups.length > 1 ? groups : chunk(links, 5).map((l) => ({ title: '', links: l }));
    return (
      <div className="mazda-flyout__columns">
        {columns.map((group, i) => (
          <div className="mazda-flyout__column" key={i}>
            {group.title && <h3 className="mazda-flyout__title">{group.title}</h3>}
            {group.links.map((link) => (
              <div key={link.id} className="mazda-flyout__entry">
                {link.description?.value?.trim() && (
                  <p className="mazda-flyout__description">{link.description.value}</p>
                )}
                <ContentSdkLink field={mazdaLink(link.link)} className="mazda-flyout__link" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <ul className={`mazda-flyout__grid mazda-flyout__grid--${layout}`}>
      {links.map((link) => (
        <li key={link.id}>
          <ContentSdkLink
            field={mazdaLink(link.link)}
            className="mazda-flyout__card"
            editable={false}
          >
            <span className="mazda-flyout__media">
              <ContentSdkImage field={link.image?.jsonValue} className="mazda-flyout__image" />
            </span>
            <span className="mazda-flyout__label">{link.link?.jsonValue?.value?.text}</span>
            {layout === 'icons' && (
              <ContentSdkText
                tag="span"
                className="mazda-flyout__subtitle"
                field={link.subtitle?.jsonValue}
              />
            )}
          </ContentSdkLink>
        </li>
      ))}
    </ul>
  );
};

const chunk = <T,>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

/** Mazda global header: logo, utility links, EN/AR link and the main menu with mega-menu flyouts */
export const Default = (props: MazdaHeaderProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { page } = useSitecore();
  // The current language label (EN or AR); the LanguageLink field points to the other one
  const currentLang = (page.locale || 'en').split('-')[0].toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!ds) return <MazdaEmptyHint name="Mazda Header" id={id} className={styles} />;

  const menus = mazdaChildren<MazdaMenuChild>(ds.children);
  const utility = menus.filter((m) => mazdaChecked(m.utility?.jsonValue));
  const main = mergeMenus(menus.filter((m) => !mazdaChecked(m.utility?.jsonValue)));
  const utilityLinks = utility.flatMap((m) => mazdaChildren<MazdaMenuLinkChild>(m.children));
  const active = main.find((m) => m.id === open);

  return (
    <header className={`component mazda mazda-header ${styles ?? ''}`} id={id}>
      <div className="mazda-header__bar">
        <div className="mazda-header__inner">
          <ContentSdkLink
            field={mazdaLink(ds.logoLink)}
            className="mazda-header__logo-link"
            editable={false}
          >
            <ContentSdkImage field={ds.logo?.jsonValue} className="mazda-header__logo" />
          </ContentSdkLink>

          <div className="mazda-header__menus">
            <div className="mazda-header__upper">
              <ul className="mazda-header__utility">
                {utilityLinks.map((link) => (
                  <li key={link.id}>
                    <ContentSdkLink field={mazdaLink(link.link)} />
                  </li>
                ))}
              </ul>
              <span className="mazda-header__lang">
                <span className="mazda-header__lang-current">{currentLang}</span>
                <ContentSdkLink field={mazdaLink(ds.languageLink)} />
              </span>
            </div>
            <nav className="mazda-header__lower" aria-label="Main">
              <ul>
                {main.map((menu) => (
                  <li key={menu.id}>
                    <button
                      type="button"
                      className={`mazda-header__menu-btn ${open === menu.id ? 'is-open' : ''}`}
                      aria-expanded={open === menu.id}
                      onClick={() => setOpen(open === menu.id ? null : menu.id)}
                    >
                      <ContentSdkText field={menu.title?.jsonValue} tag="span" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <button
            type="button"
            className={`mazda-header__burger ${mobileOpen ? 'is-open' : ''}`}
            aria-label="Menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {active && (
        <div className="mazda-flyout" role="region" aria-label={active.title?.jsonValue?.value}>
          <div className="mazda-flyout__inner">
            <Flyout menu={active} />
          </div>
          <button
            type="button"
            className="mazda-flyout__close"
            aria-label="Close"
            onClick={() => setOpen(null)}
          />
        </div>
      )}

      {mobileOpen && (
        <div className="mazda-mobile">
          {main.map((menu) => (
            <details key={menu.id} className="mazda-mobile__group">
              <summary>{menu.title?.jsonValue?.value}</summary>
              <ul>
                {menu.links.map((link) => (
                  <li key={link.id}>
                    <ContentSdkLink field={mazdaLink(link.link)} editable={false} />
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <ul className="mazda-mobile__utility">
            {utilityLinks.map((link) => (
              <li key={link.id}>
                <ContentSdkLink field={mazdaLink(link.link)} editable={false} />
              </li>
            ))}
            <li>
              <ContentSdkLink field={mazdaLink(ds.languageLink)} editable={false} />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
};
