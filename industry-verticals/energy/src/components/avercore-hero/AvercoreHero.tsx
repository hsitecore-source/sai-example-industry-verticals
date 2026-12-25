import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  FieldLink,
  Hint,
  Ltr,
  Money,
  monthlyFrom,
  Picture,
  shortName,
  useCatalog,
  useMarket,
  useT,
} from '../non-sitecore/avercoreShared';

export type AvercoreHeroProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Summary?: Field<string>;
    Image?: ImageField;
    MobileImage?: ImageField;
    PrimaryLink?: LinkField;
    SecondaryLink?: LinkField;
    ModelKey?: Field<string>;
    Compact?: Field<boolean>;
  };
};

/** Full-width picture with live text. With a ModelKey it shows that car's price and country scene. */
export const Default = (props: AvercoreHeroProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { models } = useCatalog();
  const market = useMarket();
  if (!fields?.Headline) return <Hint name="Avercore Hero" />;
  const model = models.find((item) => item.key === fields.ModelKey?.value?.trim());
  const scene =
    model &&
    (market.key === 'eg' ? model.images.heroEG : market.key === 'sa' ? model.images.heroSA : null);
  const wide = scene || fields.Image;
  const tall = scene ? undefined : fields.MobileImage;
  const compact = !!fields.Compact?.value;
  return (
    <section
      className={`component avercore av-hero av-stage ${compact ? 'is-compact' : ''} ${tall?.value?.src ? 'has-tall' : ''} ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <Picture field={wide} className="av-hero__wide" priority />
      <Picture field={tall} className="av-hero__tall" priority />
      <div className="av-container">
        <div className="av-hero__text">
          <ContentSdkText tag="h1" field={fields.Headline} />
          <ContentSdkText tag="p" field={fields.Summary} />
          <div className="av-actions">
            <FieldLink field={fields.PrimaryLink} />
            <FieldLink field={fields.SecondaryLink} className="av-button av-ghost" />
          </div>
          {model?.trims[0] && !compact && (
            <Anchor href={`/models/${model.key}`} className="av-hero__price">
              <Ltr>{shortName(model)}</Ltr> {t('from')}{' '}
              <strong>
                <Money value={monthlyFrom(model.trims[0], market)} />
              </strong>{' '}
              {t('perMonth')}
            </Anchor>
          )}
        </div>
      </div>
    </section>
  );
};
