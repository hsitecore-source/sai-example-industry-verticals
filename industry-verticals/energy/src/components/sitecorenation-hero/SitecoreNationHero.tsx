import { JSX } from 'react';
import { ImageField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  formatDate,
  hasImage,
  SnAnchor,
  SnContext,
  SnEmptyHint,
  SnField,
  SnImage,
  SnTarget,
  SnValue,
  stripLocale,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';

type HeroPage = {
  title: SnField;
  summary: SnField;
  navTitle: SnValue;
  heroImage: SnField<ImageField>;
  heroAlt: SnValue;
  ancestors?: { id: string; title: SnValue; navTitle: SnValue; url?: { path?: string } }[];
  service: SnTarget<{ title: SnField; summary: SnField }>;
  news: SnTarget<{
    title: SnField;
    summary: SnField;
    date: SnValue;
    image: SnField<ImageField>;
    imageAlt: SnValue;
  }>;
};

export type SitecoreNationHeroProps = ComponentProps & { fields: SnContext<HeroPage> };

type HeroView = { props: SitecoreNationHeroProps; variant?: 'home' | 'inner' | 'article' };

const Hero = ({ props, variant = 'inner' }: HeroView): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const page = props.fields?.data?.contextItem;
  const t = useT();
  const { isArabic, current } = useRoute();
  if (!page) return <SnEmptyHint name="SitecoreNation Hero" />;

  const service = page.service?.targetItem;
  const news = page.news?.targetItem;
  const source = service || news || page;
  const own = hasImage(page.heroImage);
  const image = own ? page.heroImage : news?.image;
  const alt = (own ? page.heroAlt?.value : news?.imageAlt?.value)?.trim() || '';
  // A picture without alternative text is decorative (hero-pattern.svg) and fills the band
  const photo = hasImage(image) && !!alt;
  const trail = (page.ancestors || [])
    .filter((item) => item.title?.value && item.url?.path)
    .map((item) => ({ ...item, path: stripLocale(item.url?.path || '/') }))
    .reverse();

  return (
    <section
      className={`component sitecorenation sn-hero sn-hero--${variant} ${photo ? 'has-photo' : ''} ${styles ?? ''}`}
      id={id}
    >
      {hasImage(image) && !photo && (
        <div className="sn-hero__pattern">
          <SnImage field={image} priority />
        </div>
      )}
      <div className="sn-container">
        <div className="sn-hero__text">
          {variant !== 'home' && current !== '/' && (
            <ol className="sn-crumbs">
              {trail.map((item) => (
                <li key={item.id}>
                  <SnAnchor href={item.path}>
                    {item.path === '/'
                      ? t('nav.home')
                      : item.navTitle?.value?.trim() || item.title?.value}
                  </SnAnchor>
                </li>
              ))}
              <li aria-current="page">
                {page.navTitle?.value?.trim() || page.title?.jsonValue?.value}
              </li>
            </ol>
          )}
          <ContentSdkText tag="h1" field={source.title?.jsonValue} />
          {variant === 'article' && news?.date?.value && (
            <p className="sn-meta">
              {t('label.published')}: <time>{formatDate(news.date.value, isArabic)}</time>
            </p>
          )}
          <ContentSdkText tag="p" className="sn-lead" field={source.summary?.jsonValue} />
        </div>
      </div>
      {photo && (
        <div className="sn-hero__photo">
          <SnImage field={image} alt={alt} sizes="(min-width: 768px) 50vw, 100vw" priority />
        </div>
      )}
    </section>
  );
};

/** C03 Inner: compact band with breadcrumb; service pages use the service's title and summary */
export const Default = (props: SitecoreNationHeroProps): JSX.Element => <Hero props={props} />;
export const Home = (props: SitecoreNationHeroProps): JSX.Element => (
  <Hero props={props} variant="home" />
);
export const Article = (props: SitecoreNationHeroProps): JSX.Element => (
  <Hero props={props} variant="article" />
);
