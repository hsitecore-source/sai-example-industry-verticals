import { JSX, MouseEvent, useEffect, useRef, useState } from 'react';
import { LinkField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  DebDatasource,
  DebImage,
  DebLinkItem,
  DebList,
  FieldLink,
  Hint,
  linkTarget,
  Picture,
  setChoices,
  stripLocale,
  useCatalog,
  useCountry,
  useRoute,
  useT,
} from '../non-sitecore/debShared';
import { DebQuickSearch, DebSearchSettings, SearchIcon, sourceId } from '../non-sitecore/debSearch';

type HeaderFields = DebSearchSettings & {
  logo?: DebImage;
  cta?: { jsonValue?: LinkField };
  children?: DebList<DebLinkItem>;
};
export type DebHeaderProps = ComponentProps & { fields: DebDatasource<HeaderFields> };

const LanguageLink = (): JSX.Element => {
  const t = useT();
  const { isArabic, current, url } = useRoute();
  const other = isArabic ? 'en' : 'ar-SA';
  const keepPlace = (event: MouseEvent<HTMLAnchorElement>) => {
    const { pathname, search, hash } = window.location;
    event.currentTarget.href = `${url(stripLocale(pathname), other)}${search}${hash}`;
  };
  return (
    <a
      href={url(current, other)}
      hrefLang={other}
      lang={isArabic ? 'en' : 'ar'}
      onClick={keepPlace}
    >
      {t('otherLanguage')}
    </a>
  );
};

const CountrySwitch = (): JSX.Element | null => {
  const t = useT();
  const { countries } = useCatalog();
  const country = useCountry();
  if (!countries.length) return null;
  return (
    <div className="deb-switch" role="group" aria-label={t('country')}>
      {countries.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={item.key === country.key}
          onClick={() => setChoices({ country: item.key })}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
};

export const Default = (props: DebHeaderProps): JSX.Element => {
  const header = props.fields?.data?.datasource;
  const t = useT();
  const { current } = useRoute();
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const [finding, setFinding] = useState(false);
  const finder = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      burger.current?.focus();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  useEffect(() => {
    if (!finding) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setFinding(false);
      finder.current?.focus();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [finding]);

  if (!header) return <Hint name="DEB Header" />;
  const shut = () => setOpen(false);
  return (
    <div
      className={`component deb ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
    >
      <a className="deb-skip" href="#content">
        {t('skipToContent')}
      </a>
      <p className="deb-notice">{t('notice')}</p>
      <div className={`deb-header ${open ? 'is-open' : ''}`}>
        <Anchor href="/" className="deb-header__logo" aria-label={t('home')} onClick={shut}>
          <Picture field={header.logo?.jsonValue} alt="" priority />
        </Anchor>
        <div className="deb-header__menu" id="deb-menu">
          <nav aria-label={t('mainMenu')}>
            <ul>
              {header.children?.results?.map((item) => {
                const href = linkTarget(item.link?.jsonValue);
                const path = stripLocale(href);
                return href ? (
                  <li key={item.id}>
                    <Anchor
                      href={href}
                      aria-current={
                        current === path || current.startsWith(`${path}/`) ? 'page' : undefined
                      }
                      onClick={shut}
                    >
                      {item.link?.jsonValue?.value.text}
                    </Anchor>
                  </li>
                ) : null;
              })}
            </ul>
          </nav>
          <div className="deb-header__tools">
            <CountrySwitch />
            <LanguageLink />
            <span onClickCapture={shut}>
              <FieldLink field={header.cta?.jsonValue} />
            </span>
          </div>
        </div>
        {sourceId(header) && (
          <button
            ref={finder}
            type="button"
            className="deb-finder"
            aria-label={t(finding ? 'findClose' : 'findOpen')}
            aria-expanded={finding}
            aria-controls="deb-quick"
            onClick={() => {
              setOpen(false);
              setFinding(!finding);
            }}
          >
            <SearchIcon />
          </button>
        )}
        <button
          ref={burger}
          type="button"
          className="deb-burger"
          aria-label={t(open ? 'closeMenu' : 'openMenu')}
          aria-expanded={open}
          aria-controls="deb-menu"
          onClick={() => {
            setFinding(false);
            setOpen(!open);
          }}
        >
          <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
            <path d="M0 1h20M0 7h20M0 13h20" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </div>
      {finding && <DebQuickSearch settings={header} onClose={() => setFinding(false)} />}
    </div>
  );
};
