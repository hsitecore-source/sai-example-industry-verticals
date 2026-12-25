import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  Chips,
  CompareButton,
  formatNumber,
  Hint,
  Ltr,
  Model,
  Money,
  monthlyFrom,
  Picture,
  Section,
  useCatalog,
  useMarket,
  usePageModel,
  useRoute,
  useT,
} from '../non-sitecore/avercoreShared';

const GROUPS: Record<string, (model: Model) => boolean> = {
  all: () => true,
  sport: (model) => ['coupe', 'cabrio', 'gran'].includes(model.body),
  sedan: (model) => model.body === 'sedan',
  suv: (model) => model.body === 'suv',
  electric: (model) => model.powertrain === 'electric',
};

/** All cars. Electric page: electric cars and future concepts. Model page: cars worth comparing. */
export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models, future } = useCatalog();
  const { current } = useRoute();
  const page = usePageModel();
  const [group, setGroup] = useState('all');
  const [sort, setSort] = useState('price');
  const [monthly, setMonthly] = useState(false);
  if (!models.length) return <Hint name="Avercore Range Grid" />;

  const electricPage = current === '/electric';
  const price = (model: Model) => model.trims[0]?.price[market.key] || 0;
  const best = (model: Model, pick: 'acceleration' | 'cargo') =>
    pick === 'cargo' ? -model.cargo : Math.min(...model.trims.map((trim) => trim.acceleration));
  let list = models.filter(electricPage ? GROUPS.electric : GROUPS[group]);
  if (page)
    list = models
      .filter((model) => model.key !== page.key)
      .sort((a, b) => Math.abs(price(a) - price(page)) - Math.abs(price(b) - price(page)))
      .slice(0, 3);
  else
    list = [...list].sort((a, b) =>
      sort === 'price' ? price(a) - price(b) : best(a, sort as 'cargo') - best(b, sort as 'cargo')
    );
  const full = current === '/models';

  return (
    <Section
      params={props.params}
      name="range"
      id="range"
      tone={full ? '' : 'av-mist'}
      title={t(electricPage ? 'electricCars' : page ? 'carsToCompare' : 'range')}
    >
      {!electricPage && !page && (
        <div className="av-toolbar">
          <Chips
            label={t('bodyStyle')}
            value={group}
            onChange={setGroup}
            options={Object.keys(GROUPS).map((value) => ({ value, label: t(`group_${value}`) }))}
          />
          {full && (
            <>
              <label className="av-select">
                {t('sortBy')}
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  {['price', 'acceleration', 'cargo'].map((value) => (
                    <option key={value} value={value}>
                      {t(`sort_${value}`)}
                    </option>
                  ))}
                </select>
              </label>
              <Chips
                label={t('price')}
                value={monthly ? 'monthly' : 'cash'}
                onChange={(value) => setMonthly(value === 'monthly')}
                options={[
                  { value: 'cash', label: t('price') },
                  { value: 'monthly', label: t('monthlyPayment') },
                ]}
              />
            </>
          )}
        </div>
      )}
      <p className="av-hidden" aria-live="polite">
        {t('carsShown', { count: list.length })}
      </p>
      <div className="av-cards av-cards--cars">
        {list.map((model) => {
          const trim = model.trims[0];
          return (
            <article className="av-card av-car" key={model.key}>
              <Anchor href={`/models/${model.key}`} className="av-car__main">
                <Picture
                  field={model.images.side}
                  alt={`${model.name}, ${model.paint}`}
                  sizes="(min-width: 900px) 30vw, 90vw"
                />
                <h3>
                  <Ltr>{model.name}</Ltr>
                </h3>
                <p className="av-small">
                  {model.bodyStyle} · {t(model.powertrain)} ·{' '}
                  {model.powertrain === 'electric' ? (
                    <Ltr>{formatNumber(Math.max(...model.trims.map((x) => x.range)))} km</Ltr>
                  ) : (
                    <Ltr>{trim.fuel} L/100 km</Ltr>
                  )}
                </p>
                <p>
                  {t('from')}{' '}
                  <strong>
                    <Money
                      value={monthly || !full ? monthlyFrom(trim, market) : trim.price[market.key]}
                    />
                  </strong>{' '}
                  {(monthly || !full) && t('perMonth')}
                </p>
              </Anchor>
              {page ? (
                <Anchor className="av-link" href={`/compare?cars=${page.trims[0].key},${trim.key}`}>
                  {t('compareNow')}
                </Anchor>
              ) : (
                <CompareButton trim={trim} />
              )}
            </article>
          );
        })}
      </div>
      {electricPage && future.length > 0 && (
        <>
          <h3 className="av-future__title">{t('comingNext')}</h3>
          <ul className="av-future">
            {future.map((model) => (
              <li key={model.key}>
                <Picture
                  field={model.images.hero}
                  alt={model.name}
                  sizes="(min-width: 900px) 25vw, 70vw"
                />
                <strong>
                  <Ltr>{model.name}</Ltr>
                </strong>
                <span>{model.summary}</span>
              </li>
            ))}
          </ul>
          <p className="av-small">{t('futureNote')}</p>
        </>
      )}
    </Section>
  );
};
