import { JSX, MouseEvent, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { ImageField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  linkTarget,
  plain,
  SnAnchor,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnImage,
  SnLink,
  SnTargets,
  stripLocale,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';
import {
  SearchIcon,
  SnQuickSearch,
  SnSearchSettings,
  sourceId,
} from '../non-sitecore/sitecorenationSearch';

type SiteSettings = SnSearchSettings & {
  siteName: SnField;
  logo: SnField<ImageField>;
  navLinks: SnTargets<SnLink>;
};

export type SitecoreNationHeaderProps = ComponentProps & { fields: SnDatasource<SiteSettings> };

/** C02: links to the same item in the other language and keeps the query string and anchor */
const LanguageSwitch = (): JSX.Element => {
  const t = useT();
  const { isArabic, current, url } = useRoute();
  const other = isArabic ? 'en' : 'ar-SA';

  const keepQueryAndAnchor = (event: MouseEvent<HTMLAnchorElement>) => {
    const { pathname, search, hash } = window.location;
    event.currentTarget.href = `${url(stripLocale(pathname), other)}${search}${hash}`;
  };

  const native = [
    { code: 'ar-SA', lang: 'ar', dir: 'rtl', label: t('lang.ar') },
    { code: 'en', lang: 'en', dir: 'ltr', label: t('lang.en') },
  ];
  return (
    <div className="sn-lang" role="group" aria-label={t('lang.switchLabel')}>
      {native.map(({ code, lang, dir, label }) =>
        code === other ? (
          <a
            key={code}
            href={url(current, other)}
            hrefLang={code}
            lang={lang}
            dir={dir}
            onClick={keepQueryAndAnchor}
          >
            {label}
          </a>
        ) : (
          <span key={code} lang={lang} dir={dir} aria-current="true">
            {label}
          </span>
        )
      )}
    </div>
  );
};

/** C01: logo, ministry name, navigation and language switch; a drawer below 768 px */
export const Default = (props: SitecoreNationHeaderProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const settings = props.fields?.data?.datasource;
  const t = useT();
  const { current } = useRoute();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [finding, setFinding] = useState(false);
  const findTrigger = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('a')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!finding) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFinding(false);
        findTrigger.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [finding]);

  if (!settings) return <SnEmptyHint name="SitecoreNation Header" />;

  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const content = document.getElementById('content');
    if (!content) return;
    event.preventDefault();
    content.setAttribute('tabindex', '-1');
    content.focus();
    content.scrollIntoView();
  };

  const logo = settings.logo?.jsonValue?.value?.src;
  return (
    <div className={`component sitecorenation sn-header ${styles ?? ''}`} id={id}>
      {logo && (
        <Head>
          <link key="sn-icon" rel="icon" type="image/svg+xml" href={logo} />
        </Head>
      )}
      <a className="sn-skip" href="#content" onClick={skip}>
        {t('nav.skipToContent')}
      </a>
      <div className="sn-container sn-header__bar">
        <SnAnchor href="/" className="sn-brand">
          <SnImage field={settings.logo} className="sn-brand__mark" sizes="55px" priority />
          <ContentSdkText tag="span" field={settings.siteName?.jsonValue} />
        </SnAnchor>
        {sourceId(settings) && (
          <button
            ref={findTrigger}
            type="button"
            className="sn-find-button"
            aria-expanded={finding}
            aria-controls="sn-find-panel"
            aria-label={t(finding ? 'find.close' : 'find.open')}
            onClick={() => {
              setOpen(false);
              setFinding(!finding);
            }}
          >
            <SearchIcon />
          </button>
        )}
        <button
          ref={trigger}
          type="button"
          className="sn-menu-button"
          aria-expanded={open}
          aria-controls="sn-menu"
          aria-label={t(open ? 'nav.closeMenu' : 'nav.menu')}
          onClick={() => {
            setFinding(false);
            if (open) close();
            else setOpen(true);
          }}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path
              d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div id="sn-menu" ref={menu} className={`sn-menu ${open ? 'is-open' : ''}`}>
          <nav aria-label={t('nav.menu')}>
            <ul>
              {(settings.navLinks?.targetItems || []).map((item) => {
                const href = linkTarget(item.target) || '/';
                const path = stripLocale(href);
                const section = path !== '/' && current.startsWith(`${path}/`);
                return (
                  <li key={item.id}>
                    <SnAnchor
                      href={href}
                      className={section ? 'is-section' : undefined}
                      aria-current={current === path ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {plain(item.label)}
                    </SnAnchor>
                  </li>
                );
              })}
            </ul>
          </nav>
          <LanguageSwitch />
        </div>
      </div>
      <div id="sn-find-panel" className="sn-find-panel" hidden={!finding}>
        {finding && <SnQuickSearch settings={settings} onClose={() => setFinding(false)} />}
      </div>
    </div>
  );
};
