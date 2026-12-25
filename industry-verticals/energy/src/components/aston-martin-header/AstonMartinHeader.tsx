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
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinMenuChild,
  AstonMartinMenuLinkChild,
  AstonMartinQueryFields,
  hasImage,
  hasText,
  astonMartinChecked,
  astonMartinChildren,
  astonMartinLink,
} from '../non-sitecore/astonMartinShared';

type HeaderDatasource = {
  logo: AstonMartinGql<ImageField>;
  logoLink: AstonMartinGql<LinkField>;
  languageLink: AstonMartinGql<LinkField>;
  children?: { results: AstonMartinMenuChild[] };
};

export type AstonMartinHeaderProps = ComponentProps & {
  fields: AstonMartinQueryFields<HeaderDatasource>;
};

type MenuLayout = 'vehicles' | 'icons' | 'columns';

/** The flyout layout follows the content: images only = vehicle grid, images + subtitles = icon cards, else link columns */
const layoutOf = (links: AstonMartinMenuLinkChild[]): MenuLayout => {
  const withImage = links.filter((l) => hasImage(l.image?.jsonValue));
  if (links.length && withImage.length === links.length) {
    return links.some((l) => hasText(l.subtitle?.jsonValue)) ? 'icons' : 'vehicles';
  }
  return 'columns';
};

/** Groups links by their Group field, keeping source order; links without a group join the previous group */
const groupLinks = (links: AstonMartinMenuLinkChild[]) => {
  const groups: { title: string; links: AstonMartinMenuLinkChild[] }[] = [];
  links.forEach((link) => {
    const title = link.group?.value?.trim() ?? '';
    const last = groups[groups.length - 1];
    if (last && (title === '' || title === last.title)) last.links.push(link);
    else groups.push({ title, links: [link] });
  });
  return groups;
};

type MergedMenu = {
  id: string;
  title: AstonMartinMenuChild['title'];
  links: AstonMartinMenuLinkChild[];
};

/**
 * GraphQL `children` returns at most 10 items, so a long menu is stored as consecutive Aston Martin Menu
 * items with the same Title (e.g. Locations); they are shown as one menu.
 */
const mergeMenus = (menus: AstonMartinMenuChild[]): MergedMenu[] =>
  menus.reduce<MergedMenu[]>((acc, menu) => {
    const links = astonMartinChildren<AstonMartinMenuLinkChild>(menu.children);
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
      <div className="am-flyout__columns">
        {columns.map((group, i) => (
          <div className="am-flyout__column" key={i}>
            {group.title && <h3 className="am-flyout__title">{group.title}</h3>}
            {group.links.map((link) => (
              <div key={link.id} className="am-flyout__entry">
                {link.description?.value?.trim() && (
                  <p className="am-flyout__description">{link.description.value}</p>
                )}
                <ContentSdkLink field={astonMartinLink(link.link)} className="am-flyout__link" />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <ul className={`am-flyout__grid am-flyout__grid--${layout}`}>
      {links.map((link) => (
        <li key={link.id}>
          <ContentSdkLink
            field={astonMartinLink(link.link)}
            className="am-flyout__card"
            editable={false}
          >
            <span className="am-flyout__media">
              <ContentSdkImage field={link.image?.jsonValue} className="am-flyout__image" />
            </span>
            <span className="am-flyout__label">{link.link?.jsonValue?.value?.text}</span>
            {layout === 'icons' && (
              <ContentSdkText
                tag="span"
                className="am-flyout__subtitle"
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

/** AstonMartin global header: logo, utility links, EN/AR link and the main menu with mega-menu flyouts */
export const Default = (props: AstonMartinHeaderProps): JSX.Element => {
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

  if (!ds) return <AstonMartinEmptyHint name="Aston Martin Header" id={id} className={styles} />;

  const menus = astonMartinChildren<AstonMartinMenuChild>(ds.children);
  const utility = menus.filter((m) => astonMartinChecked(m.utility?.jsonValue));
  const main = mergeMenus(menus.filter((m) => !astonMartinChecked(m.utility?.jsonValue)));
  const utilityLinks = utility.flatMap((m) =>
    astonMartinChildren<AstonMartinMenuLinkChild>(m.children)
  );
  const active = main.find((m) => m.id === open);

  return (
    <header className={`component aston-martin am-header ${styles ?? ''}`} id={id}>
      <div className="am-header__bar">
        <div className="am-header__inner">
          <ContentSdkLink
            field={astonMartinLink(ds.logoLink)}
            className="am-header__logo-link"
            editable={false}
          >
            <ContentSdkImage field={ds.logo?.jsonValue} className="am-header__logo" />
          </ContentSdkLink>

          <div className="am-header__menus">
            <div className="am-header__upper">
              <ul className="am-header__utility">
                {utilityLinks.map((link) => (
                  <li key={link.id}>
                    <ContentSdkLink field={astonMartinLink(link.link)} />
                  </li>
                ))}
              </ul>
              <span className="am-header__lang">
                <span className="am-header__lang-current">{currentLang}</span>
                <ContentSdkLink field={astonMartinLink(ds.languageLink)} />
              </span>
            </div>
            <nav className="am-header__lower" aria-label="Main">
              <ul>
                {main.map((menu) => (
                  <li key={menu.id}>
                    <button
                      type="button"
                      className={`am-header__menu-btn ${open === menu.id ? 'is-open' : ''}`}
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
            className={`am-header__burger ${mobileOpen ? 'is-open' : ''}`}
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
        <div className="am-flyout" role="region" aria-label={active.title?.jsonValue?.value}>
          <div className="am-flyout__inner">
            <Flyout menu={active} />
          </div>
          <button
            type="button"
            className="am-flyout__close"
            aria-label="Close"
            onClick={() => setOpen(null)}
          />
        </div>
      )}

      {mobileOpen && (
        <div className="am-mobile">
          {main.map((menu) => (
            <details key={menu.id} className="am-mobile__group">
              <summary>{menu.title?.jsonValue?.value}</summary>
              <ul>
                {menu.links.map((link) => (
                  <li key={link.id}>
                    <ContentSdkLink field={astonMartinLink(link.link)} editable={false} />
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <ul className="am-mobile__utility">
            {utilityLinks.map((link) => (
              <li key={link.id}>
                <ContentSdkLink field={astonMartinLink(link.link)} editable={false} />
              </li>
            ))}
            <li>
              <ContentSdkLink field={astonMartinLink(ds.languageLink)} editable={false} />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
};
