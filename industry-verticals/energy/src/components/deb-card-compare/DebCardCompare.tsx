import { JSX, ReactNode } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Card,
  Hint,
  isolate,
  Ltr,
  Money,
  Picture,
  Section,
  SectionHead,
  Select,
  setChoices,
  ToolFields,
  useCatalog,
  useChoices,
  useCountry,
  useT,
} from '../non-sitecore/debShared';
import { amount } from '../non-sitecore/debMath';

export type DebCardCompareProps = ComponentProps & { fields?: ToolFields };

const FIRST_PAIR = ['travel-card', 'cashback-card'];

/** Two cards side by side. The better value is marked with a word, not only with colour. */
export const Default = (props: DebCardCompareProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { key: country, scale, currency } = useCountry();
  const { cards } = useCatalog();
  const { compare = FIRST_PAIR } = useChoices();
  if (!fields?.Title || cards.length < 2) return <Hint name="DEB Card Compare" />;
  const pick = (index: number) => cards.find((card) => card.key === compare[index]) || cards[index];
  const pair: [Card, Card] = [pick(0), pick(1)];
  const choose = (index: number, key: string) => {
    const keys = pair.map((card) => card.key);
    // Choosing the other side's card swaps the two
    if (keys[1 - index] === key) keys[1 - index] = keys[index];
    keys[index] = key;
    setChoices({ compare: keys });
  };
  const row = (
    label: string,
    show: (card: Card) => ReactNode,
    value?: (card: Card) => number,
    lowerIsBetter = false
  ) => {
    const better = (card: Card, other: Card) =>
      !!value && (lowerIsBetter ? value(card) < value(other) : value(card) > value(other));
    return (
      <tr>
        <th scope="row">{label}</th>
        {pair.map((card, index) => (
          <td key={card.key}>
            {show(card)}
            {better(card, pair[1 - index]) && <span className="deb-better">{t('better')}</span>}
          </td>
        ))}
      </tr>
    );
  };
  const fee = (card: Card) => card.fee[country];
  return (
    <Section params={params} id="compare">
      <SectionHead title={fields.Title} intro={fields.Intro} />
      {cards.length > 2 && (
        <div className="deb-compare__pick">
          {(['firstCard', 'secondCard'] as const).map((label, index) => (
            <Select
              key={label}
              id={`deb-${label}`}
              label={t(label)}
              options={cards.map((card) => ({ value: card.key, label: card.name }))}
              value={pair[index].key}
              onChange={(key) => choose(index, key)}
            />
          ))}
        </div>
      )}
      <table className="deb-table">
        <thead>
          <tr>
            <td />
            {pair.map((card) => (
              <th scope="col" key={card.key}>
                <div style={{ maxWidth: 260 }}>
                  <Picture field={card.image} />
                </div>
                <strong style={{ fontWeight: 500 }}>{card.name}</strong>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {row(t('bestFor'), (card) => card.bestFor)}
          {row(
            t('yearlyFee'),
            (card) => (fee(card) ? <Money value={fee(card)} /> : t('free')),
            fee,
            true
          )}
          {row(
            t('points'),
            (card) =>
              card.points
                ? t('pointsPer', { n: card.points, amount: isolate(amount(10 * scale, currency)) })
                : t('none'),
            (card) => card.points
          )}
          {row(
            t('cashback'),
            (card) => (card.cashback ? <Ltr>{card.cashback}%</Ltr> : t('none')),
            (card) => card.cashback
          )}
          {row(
            t('lounge'),
            (card) => card.lounge || t('none'),
            (card) => card.lounge
          )}
        </tbody>
      </table>
      <Actions primary={fields.Link} />
    </Section>
  );
};
