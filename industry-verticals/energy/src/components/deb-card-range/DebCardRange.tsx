import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Anchor,
  Hint,
  Money,
  Picture,
  Section,
  SectionHead,
  ToolFields,
  useCatalog,
  useCountry,
  usePageName,
  useT,
} from '../non-sitecore/debShared';

export type DebCardRangeProps = ComponentProps & { fields?: ToolFields };

/** All cards with the fee of the chosen country. On a card page that card is left out. */
export const Default = (props: DebCardRangeProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const country = useCountry();
  const pageName = usePageName();
  const { cards } = useCatalog();
  if (!fields?.Title || !cards.length) return <Hint name="DEB Card Range" />;
  return (
    <Section params={params}>
      <SectionHead title={fields.Title} intro={fields.Intro} />
      <div className="deb-grid">
        {cards
          .filter((card) => card.key !== pageName)
          .map((card) => (
            <article className={`deb-panel deb-card is-${card.tone}`} key={card.key}>
              <Picture field={card.image} />
              <div>
                <h3>{card.name}</h3>
                <p>{card.benefit}</p>
                <p className="deb-small">
                  {t('yearlyFee')}:{' '}
                  {card.fee[country.key] ? <Money value={card.fee[country.key]} /> : t('free')}
                </p>
                <Anchor
                  className="deb-link"
                  href={`/cards/${card.key}`}
                  aria-label={`${t('seeCard')}: ${card.name}`}
                >
                  {t('seeCard')}
                </Anchor>
              </div>
            </article>
          ))}
      </div>
      <Actions primary={fields.Link} />
    </Section>
  );
};
