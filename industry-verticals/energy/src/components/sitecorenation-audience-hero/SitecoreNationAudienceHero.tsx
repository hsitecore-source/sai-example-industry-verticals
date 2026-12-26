import { JSX } from 'react';
import { ImageField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  hasImage,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnImage,
  SnValue,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationAudienceHeroProps = ComponentProps & {
  /** Datasource: the Home page (default) or a Hero Content item (personalised variants) */
  fields: SnDatasource<{
    title: SnField;
    summary: SnField;
    heroImage: SnField<ImageField>;
    heroAlt: SnValue;
  }>;
};

const Hero = ({
  wide,
  ...props
}: SitecoreNationAudienceHeroProps & { wide?: boolean }): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const hero = props.fields?.data?.datasource;
  if (!hero) return <SnEmptyHint name="SitecoreNation Audience Hero" />;

  const photo = hasImage(hero.heroImage);

  return (
    <section
      className={`component sitecorenation sn-hero sn-hero--home ${wide && photo ? 'sn-hero--wide' : ''} ${photo ? 'has-photo' : ''} ${styles ?? ''}`}
      id={id}
    >
      <div className="sn-container">
        <div className="sn-hero__text">
          <ContentSdkText tag="h1" field={hero.title?.jsonValue} />
          <ContentSdkText tag="p" className="sn-lead" field={hero.summary?.jsonValue} />
        </div>
      </div>
      {photo && (
        <div className="sn-hero__photo">
          <SnImage
            field={hero.heroImage}
            alt={hero.heroAlt?.value?.trim() || ''}
            sizes={wide ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
            priority
          />
        </div>
      )}
    </section>
  );
};

/** Home hero whose text and photo come from a datasource, so each audience can have its own */
export const Default = (props: SitecoreNationAudienceHeroProps): JSX.Element => <Hero {...props} />;
/** The photo fills the whole band and moves slowly behind the text */
export const Wide = (props: SitecoreNationAudienceHeroProps): JSX.Element => (
  <Hero {...props} wide />
);
