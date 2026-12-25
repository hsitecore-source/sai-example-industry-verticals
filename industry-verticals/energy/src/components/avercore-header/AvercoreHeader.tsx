import { JSX, MouseEvent, useEffect, useRef, useState } from 'react';
import { LinkField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Anchor,
  AvDatasource,
  AvImage,
  AvLinkItem,
  FieldLink,
  Hint,
  linkTarget,
  Ltr,
  MarketKey,
  Money,
  monthlyFrom,
  Picture,
  setChoices,
  shortName,
  stripLocale,
  trimName,
  useCatalog,
  useChoices,
  useMarket,
  usePageTrim,
  useRoute,
  useT,
} from '../non-sitecore/avercoreShared';

type HeaderFields = {
  logo?: AvImage;
  cta?: { jsonValue?: LinkField };
  children?: { results?: AvLinkItem[] };
};
export type AvercoreHeaderProps = ComponentProps & { fields: AvDatasource<HeaderFields> };

const LanguageSwitch = (): JSX.Element => {
  const { isArabic, current, url } = useRoute();
  const other = isArabic ? 'en' : 'ar-EG';
  const keepPlace = (event: MouseEvent<HTMLAnchorElement>) => {
    const { pathname, search, hash } = window.location;
    event.currentTarget.href = `${url(stripLocale(pathname), other)}${search}${hash}`;
  };
  return (
    <a
      className="av-language"
      href={url(current, other)}
      hrefLang={other}
      lang={isArabic ? 'en' : 'ar'}
      dir={isArabic ? 'ltr' : 'rtl'}
      onClick={keepPlace}
    >
      {isArabic ? 'English' : 'العربية'}
    </a>
  );
};

const MarketSwitch = ({ id }: { id: string }): JSX.Element | null => {
  const { markets } = useCatalog();
  const market = useMarket();
  const t = useT();
  if (!markets.length) return null;
  return (
    <label className="av-market" htmlFor={id}>
      <span className="av-hidden">{t('country')}</span>
      <select
        id={id}
        value={market.key}
        onChange={(event) => setChoices({ market: event.target.value as MarketKey })}
      >
        {markets.map((item) => (
          <option key={item.key} value={item.key}>
            {item.name}
          </option>
        ))}
      </select>
    </label>
  );
};

/** Chosen cars follow the visitor from page to page */
const CompareTray = (): JSX.Element | null => {
  const t = useT();
  const { models } = useCatalog();
  const { compare = [] } = useChoices();
  const { current } = useRoute();
  const trims = compare
    .map((key) => allTrims(models).find((trim) => trim.key === key))
    .filter((trim) => !!trim);
  if (!trims.length || current === '/compare') return null;
  return (
    <div className="avercore av-tray" role="region" aria-label={t('compare')}>
      <ul>
        {trims.map((trim) => (
          <li key={trim.key}>
            <Picture field={trim.model.images.side} sizes="96px" />
            <Ltr>{trimName(trim)}</Ltr>
            <button
              type="button"
              aria-label={`${t('removeFromCompare')}: ${trimName(trim)}`}
              onClick={() => setChoices({ compare: compare.filter((key) => key !== trim.key) })}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <Anchor className="av-button" href={`/compare?cars=${trims.map((x) => x.key).join(',')}`}>
        {t('compareNow')}
      </Anchor>
    </div>
  );
};

export const Default = (props: AvercoreHeaderProps): JSX.Element => {
  const header = props.fields?.data?.datasource;
  const t = useT();
  const { models } = useCatalog();
  const market = useMarket();
  const { current } = useRoute();
  const trim = usePageTrim();
  const [menu, setMenu] = useState<'' | 'cars' | 'all'>('');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (event: Event) => {
      const escape = event instanceof KeyboardEvent && event.key === 'Escape';
      const outside = event.type === 'pointerdown' && !box.current?.contains(event.target as Node);
      if (escape || outside) setMenu('');
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [menu]);

  if (!header) return <Hint name="Avercore Header" />;
  const links = header.children?.results || [];
  const shut = () => setMenu('');

  return (
    <>
      <div
        ref={box}
        className={`component avercore av-header ${menu ? `is-${menu}` : ''} ${props.params.styles ?? ''}`}
        id={props.params.RenderingIdentifier}
      >
        <a className="av-skip" href="#content">
          {t('skip')}
        </a>
        <div className="av-container av-header__bar">
          <Anchor href="/" className="av-logo" onClick={shut}>
            <Picture field={header.logo?.jsonValue} alt="Avercore" priority />
          </Anchor>
          <button
            type="button"
            className="av-burger"
            aria-expanded={menu === 'all'}
            aria-controls="av-nav"
            onClick={() => setMenu(menu === 'all' ? '' : 'all')}
          >
            {t(menu === 'all' ? 'close' : 'menu')}
          </button>
          <nav id="av-nav" aria-label={t('menu')}>
            <button
              type="button"
              className="av-nav__cars"
              aria-expanded={menu !== ''}
              onClick={() => setMenu(menu === 'cars' ? '' : 'cars')}
            >
              {t('cars')}
            </button>
            {links.map((item) => {
              const href = linkTarget(item.link?.jsonValue);
              return href ? (
                <Anchor
                  key={item.id}
                  href={href}
                  aria-current={current === stripLocale(href) ? 'page' : undefined}
                  onClick={shut}
                >
                  {item.link?.jsonValue?.value.text}
                </Anchor>
              ) : null;
            })}
          </nav>
          <div className="av-header__tools">
            <MarketSwitch id="av-market" />
            <LanguageSwitch />
            <FieldLink field={header.cta?.jsonValue} />
          </div>
        </div>
        {menu && (
          <div className="av-flyout">
            <ul className="av-container">
              {models.map((model) => (
                <li key={model.key}>
                  <Anchor href={`/models/${model.key}`} onClick={shut}>
                    <Picture field={model.images.side} sizes="220px" />
                    <strong>
                      <Ltr>{shortName(model)}</Ltr>
                    </strong>
                    <span>{model.bodyStyle}</span>
                  </Anchor>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {trim && (
        <div className="avercore av-drivebar">
          <span>
            <strong>
              <Ltr>{trimName(trim)}</Ltr>
            </strong>
            <Money value={monthlyFrom(trim, market)} /> {t('perMonth')}
          </span>
          <Anchor className="av-button" href={`/test-drive?car=${trim.key}`}>
            {t('bookTestDrive')}
          </Anchor>
        </div>
      )}
      <CompareTray />
    </>
  );
};
