import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Hint,
  Ltr,
  Picture,
  Section,
  SectionHead,
  ToolFields,
  useCatalog,
  usePageName,
  useRoute,
  useT,
} from '../non-sitecore/debShared';

export type DebPartnerStripProps = ComponentProps & { fields?: ToolFields };

/** Partners of the current card page, or all of them elsewhere. Always labelled as invented. */
export const Default = (props: DebPartnerStripProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { isArabic } = useRoute();
  const pageName = usePageName();
  const { cards, partners } = useCatalog();
  if (!fields?.Title || !partners.length) return <Hint name="DEB Partner Strip" />;
  const isCardPage = cards.some((card) => card.key === pageName);
  return (
    <Section params={params}>
      <SectionHead title={fields.Title} intro={fields.Intro} />
      <ul className="deb-partners">
        {partners
          .filter((partner) => !isCardPage || partner.card === pageName)
          .map((partner) => (
            <li key={partner.key}>
              <Picture field={partner.symbol} />
              <div>
                <h3>
                  <Ltr>{partner.name}</Ltr>
                </h3>
                <p className="deb-small">
                  {[partner.type, t('invented')].join(isArabic ? '، ' : ', ')}
                </p>
                <p>{partner.benefit}</p>
              </div>
            </li>
          ))}
      </ul>
      <Actions primary={fields.Link} />
    </Section>
  );
};
