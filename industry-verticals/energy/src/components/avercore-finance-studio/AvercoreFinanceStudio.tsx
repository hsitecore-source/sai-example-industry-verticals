import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Anchor,
  Hint,
  Ltr,
  Money,
  offerPlan,
  Picture,
  Plan,
  quote,
  Section,
  setChoices,
  Slider,
  standardPlan,
  trimName,
  useCatalog,
  useChoices,
  useMarket,
  useOffers,
  usePageTrim,
  useT,
} from '../non-sitecore/avercoreShared';

const TERMS = [12, 24, 36, 48, 60, 72, 84];
const FINALS = [0, 20, 25, 30, 35];

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models } = useCatalog();
  const pageTrim = usePageTrim();
  const { offer: chosenOffer } = useChoices();
  const [car, setCar] = useState('');
  const [own, setOwn] = useState<{ market: string; plan: Plan } | null>(null);
  const trims = allTrims(models);
  const known = pageTrim || trims.find((trim) => trim.key === car);
  const active = useOffers().find((offer) => offer.key === chosenOffer && offer.months > 0);
  const trim =
    known ||
    trims.find((item) => active?.models.includes(item.model.key)) ||
    trims.find((item) => item.key === 'e5-standard') ||
    trims[0];
  const offers = useOffers(trim?.model).filter((offer) => offer.months > 0);
  if (!trim) return <Hint name="Avercore Finance Studio" />;

  // An offer keeps its own terms. Moving a slider goes back to the standard rate.
  const offer = offers.find((item) => item.key === chosenOffer);
  const plan: Plan = offer
    ? offerPlan(offer, market)
    : own?.market === market.key
      ? own.plan
      : standardPlan(market);
  const change = (part: Partial<Plan>) => {
    setOwn({ market: market.key, plan: { ...plan, rate: market.rate, ...part } });
    if (offer) setChoices({ offer: undefined });
  };
  const terms = TERMS.filter((months) => months <= market.maxMonths);
  const price = trim.price[market.key];
  const result = quote(price, plan);
  const line = (key: string, value: number) => (
    <div>
      <dt>{t(key)}</dt>
      <dd>
        <Money value={value} />
      </dd>
    </div>
  );
  return (
    <Section
      params={props.params}
      name="finance"
      id="finance"
      title={t('financeTitle')}
      intro={t('financeIntro')}
    >
      <div className="av-studio">
        <div className="av-studio__controls">
          {!pageTrim && (
            <label className="av-select">
              {t('chooseCar')}
              <select value={trim.key} onChange={(event) => setCar(event.target.value)}>
                {trims.map((item) => (
                  <option key={item.key} value={item.key}>
                    {trimName(item)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Slider
            id="av-deposit"
            label={t('deposit')}
            output={
              <>
                <Ltr>{plan.deposit}%</Ltr> · <Money value={result.deposit} />
              </>
            }
            min={market.minDeposit}
            max={70}
            step={5}
            value={plan.deposit}
            onChange={(deposit) => change({ deposit, final: deposit > 60 ? 0 : plan.final })}
          />
          <Slider
            id="av-term"
            label={t('term')}
            output={`${plan.months} ${t('months')}`}
            min={0}
            max={terms.length - 1}
            step={1}
            value={terms.indexOf(plan.months)}
            onChange={(index) => change({ months: terms[index] })}
          />
          <Slider
            id="av-final"
            label={t('finalPayment')}
            output={plan.final ? <Ltr>{plan.final}%</Ltr> : t('none')}
            min={0}
            max={FINALS.length - 1}
            step={1}
            value={Math.max(0, FINALS.indexOf(plan.final))}
            onChange={(index) =>
              change({ final: FINALS[index], deposit: Math.min(plan.deposit, 60) })
            }
          />
          {offers.length > 0 && (
            <div>
              <p className="av-label">{t('applyOffer')}</p>
              <div className="av-chips" role="group" aria-label={t('applyOffer')}>
                {offers.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={item === offer}
                    onClick={() => setChoices({ offer: item === offer ? undefined : item.key })}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
              {offer && <p className="av-small">{offer.summary}</p>}
            </div>
          )}
        </div>
        <div className="av-studio__result av-stage">
          <Picture field={trim.model.images.side} alt={trim.model.name} sizes="420px" />
          <p>
            <Ltr>{trimName(trim)}</Ltr> · {t('monthlyPayment')}
          </p>
          <p className="av-studio__monthly" aria-live="polite">
            <Money value={result.monthly} />
          </p>
          <dl className="av-pairs">
            {line('price', price)}
            {line('financed', result.financed)}
            <div>
              <dt>{t('profitRate')}</dt>
              <dd>
                <Ltr>{plan.rate}%</Ltr>
              </dd>
            </div>
            {line('totalProfit', result.profit)}
            {result.final > 0 && line('finalPayment', result.final)}
            {line('totalPaid', result.total)}
          </dl>
          <Anchor className="av-button" href={`/test-drive?car=${trim.key}`}>
            {t('bookTestDrive')}
          </Anchor>
        </div>
      </div>
      <p className="av-small">{t('financeNote')}</p>
    </Section>
  );
};
