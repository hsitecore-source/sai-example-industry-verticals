import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Anchor,
  Chips,
  Hint,
  Ltr,
  Money,
  Offer,
  offerPlan,
  quote,
  Section,
  setChoices,
  trimName,
  useCatalog,
  useMarket,
  useOffers,
  usePageTrim,
  useRoute,
  useT,
} from '../non-sitecore/avercoreShared';

const Card = ({ offer }: { offer: Offer }): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { isArabic } = useRoute();
  const { models } = useCatalog();
  const pageTrim = usePageTrim();
  const example =
    pageTrim && offer.models.includes(pageTrim.model.key)
      ? pageTrim
      : allTrims(models)
          .filter((trim) => offer.models.includes(trim.model.key))
          .sort((a, b) => a.price[market.key] - b.price[market.key])[0];
  const plan = offer.months ? offerPlan(offer, market) : null;
  const result = plan && example && quote(example.price[market.key], plan);
  const until = new Intl.DateTimeFormat(isArabic ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(offer.end));
  return (
    <article className="av-card av-offer">
      <h3>{offer.title}</h3>
      <p>{offer.summary}</p>
      {result && example && (
        <p className="av-offer__example">
          <span>
            <Ltr>{trimName(example)}</Ltr> {t('from')}
          </span>
          <strong className="av-number">
            <Money value={result.monthly} />
          </strong>
          <span>{t('perMonth')}</span>
        </p>
      )}
      <p className="av-small">
        {t('validUntil')} {until}
      </p>
      <details>
        <summary>{t('seeTerms')}</summary>
        {result && plan && (
          <dl className="av-pairs">
            <dt>{t('deposit')}</dt>
            <dd>
              <Money value={result.deposit} />
            </dd>
            <dt>{t('profitRate')}</dt>
            <dd>
              <Ltr>{plan.rate}%</Ltr>
            </dd>
            <dt>{t('term')}</dt>
            <dd>
              {plan.months} {t('months')}
            </dd>
            {result.final > 0 && (
              <>
                <dt>{t('finalPayment')}</dt>
                <dd>
                  <Money value={result.final} />
                </dd>
              </>
            )}
            <dt>{t('totalPaid')}</dt>
            <dd>
              <Money value={result.total} />
            </dd>
          </dl>
        )}
        <p className="av-small">{offer.terms}</p>
      </details>
      <Anchor
        className="av-button"
        href={
          plan
            ? pageTrim
              ? '#finance'
              : '/finance#finance'
            : `/test-drive${example ? `?car=${example.key}` : ''}`
        }
        onClick={() => setChoices({ offer: plan ? offer.key : undefined })}
      >
        {offer.cta}
      </Anchor>
    </article>
  );
};

export const Default = (props: ComponentProps): JSX.Element | null => {
  const t = useT();
  const trim = usePageTrim();
  const { current } = useRoute();
  const { offers: all } = useCatalog();
  const offers = useOffers(trim?.model);
  const [type, setType] = useState('all');
  if (!all.length) return <Hint name="Avercore Offer Cards" />;
  const financeOnly = current === '/finance';
  const list = offers.filter((offer) =>
    financeOnly ? offer.months > 0 : type === 'all' || offer.type === type
  );
  const types = ['all', ...new Set(offers.map((offer) => offer.type))];
  const filters = !financeOnly && !trim && types.length > 2;
  return (
    <Section
      params={props.params}
      name="offers"
      id="offers"
      tone="av-mist"
      title={t(financeOnly ? 'financeOffers' : trim ? 'offersForThisCar' : 'offers')}
    >
      {filters && (
        <Chips
          label={t('offers')}
          value={type}
          onChange={setType}
          options={types.map((value) => ({ value, label: t(`offerType_${value}`) }))}
        />
      )}
      {list.length ? (
        <div className="av-cards">
          {list.map((offer) => (
            <Card key={offer.key} offer={offer} />
          ))}
        </div>
      ) : (
        <p>{t('noOffers')}</p>
      )}
    </Section>
  );
};
