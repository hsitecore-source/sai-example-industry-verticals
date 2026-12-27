import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Anchor,
  Hint,
  Picture,
  Section,
  SectionHead,
  ToolFields,
  useOffers,
  useT,
} from '../non-sitecore/debShared';

export type DebOfferCardsProps = ComponentProps & { fields?: ToolFields };

/** Offers of the chosen country that run today. The editor uses the theme's preview date. */
export const Default = (props: DebOfferCardsProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const offers = useOffers();
  if (!fields?.Title) return <Hint name="DEB Offer Cards" />;
  return (
    <Section params={params}>
      <SectionHead title={fields.Title} intro={fields.Intro} />
      {offers.length ? (
        <div className="deb-grid">
          {offers.map((offer) => (
            <article className="deb-offer" key={offer.key}>
              <Picture field={offer.image} />
              <div>
                <h3>{offer.title}</h3>
                <p>{offer.summary}</p>
                <p className="deb-small">
                  <strong style={{ fontWeight: 500 }}>{t('terms')}:</strong> {offer.terms}
                </p>
                <Anchor className="deb-link" href={offer.address}>
                  {offer.cta}
                </Anchor>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p>{t('noOffers')}</p>
      )}
      <Actions primary={fields.Link} />
    </Section>
  );
};
