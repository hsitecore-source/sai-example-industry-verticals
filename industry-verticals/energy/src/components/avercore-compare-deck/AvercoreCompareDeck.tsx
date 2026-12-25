import { JSX, ReactNode, useEffect, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Anchor,
  formatNumber,
  Hint,
  Ltr,
  Money,
  monthlyFrom,
  offerPlan,
  Picture,
  quote,
  setChoices,
  shortName,
  suggestedPairs,
  Trim,
  trimName,
  useCatalog,
  useChoices,
  useCompared,
  useMarket,
  useOffers,
  useT,
} from '../non-sitecore/avercoreShared';

type Row = { key: string; label: string; cells: ReactNode[]; same: boolean };

/** Up to three facts. No car is called the winner. */
const Summary = ({ a, b }: { a: Trim; b: Trim }): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const facts: ReactNode[] = [];
  const say = (key: string, first: Trim, value: ReactNode) => {
    const second = first === a ? b : a;
    const parts = t(key).split(/(\{A\}|\{B\}|\{value\})/);
    facts.push(
      <li key={key}>
        {parts.map((part, index) =>
          part === '{A}' ? (
            <Ltr key={index}>{trimName(first)}</Ltr>
          ) : part === '{B}' ? (
            <Ltr key={index}>{trimName(second)}</Ltr>
          ) : part === '{value}' ? (
            <strong key={index}>{value}</strong>
          ) : (
            part
          )
        )}
      </li>
    );
  };
  const cost = a.price[market.key] - b.price[market.key];
  if (cost) say('factPrice', cost < 0 ? a : b, <Money value={Math.abs(cost)} />);
  const time = a.acceleration - b.acceleration;
  if (time) say('factSpeed', time < 0 ? a : b, <Ltr>{formatNumber(Math.abs(time), 1)}</Ltr>);
  const space = a.model.cargo - b.model.cargo;
  if (space) say('factSpace', space > 0 ? a : b, <Ltr>{Math.abs(space)}</Ltr>);
  return <ul className="av-facts">{facts}</ul>;
};

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models, features } = useCatalog();
  const { compare } = useChoices();
  const offers = useOffers();
  const trims = useCompared();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [copied, setCopied] = useState(false);
  const keys = trims.map((trim) => trim.key);

  // The page address always describes the comparison, so it can be shared
  useEffect(() => {
    if (!compare?.length) return;
    const address = new URL(window.location.href);
    address.searchParams.set('cars', compare.join(','));
    window.history.replaceState(window.history.state, '', address);
  }, [compare]);

  if (!models.length) return <Hint name="Avercore Compare Deck" />;
  const change = (index: number, key: string) =>
    setChoices({ compare: keys.map((old, i) => (i === index ? key : old)).filter(Boolean) });

  const row = (
    key: string,
    get: (trim: Trim) => string | number,
    show?: (trim: Trim) => ReactNode
  ): Row => ({
    key,
    label: t(key),
    cells: trims.map((trim) => (show ? show(trim) : <Ltr key={trim.key}>{get(trim)}</Ltr>)),
    same: new Set(trims.map(get)).size === 1,
  });
  const unit = (value: number, name: string) => `${formatNumber(value, 1)} ${name}`;
  // eslint-disable-next-line react/display-name -- returns a cell renderer, not a component
  const only = (kind: 'petrol' | 'electric', get: (trim: Trim) => string) => (trim: Trim) =>
    trim.model.powertrain === kind ? (
      <Ltr>{get(trim)}</Ltr>
    ) : (
      <span className="av-na">{t(kind === 'petrol' ? 'electricCar' : 'petrolCar')}</span>
    );
  const bestOffer = (trim: Trim) =>
    offers
      .filter((offer) => offer.months && offer.models.includes(trim.model.key))
      .map((offer) => ({
        offer,
        monthly: quote(trim.price[market.key], offerPlan(offer, market)).monthly,
      }))
      .sort((x, y) => x.monthly - y.monthly)[0];
  const has = (kind: string) => trims.some((trim) => trim.model.powertrain === kind);
  const petrolRow = (key: string, get: (trim: Trim) => string) =>
    has('petrol') ? [row(key, (trim) => get(trim), only('petrol', get))] : [];
  const electricRow = (key: string, get: (trim: Trim) => string) =>
    has('electric') ? [row(key, (trim) => get(trim), only('electric', get))] : [];

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: t('priceAndFinance'),
      rows: [
        row(
          'price',
          (x) => x.price[market.key],
          (x) => <Money value={x.price[market.key]} />
        ),
        row(
          'monthlyPayment',
          (x) => monthlyFrom(x, market),
          (x) => <Money value={monthlyFrom(x, market)} />
        ),
        row(
          'lowestOffer',
          (x) => bestOffer(x)?.monthly || 0,
          (x) => {
            const best = bestOffer(x);
            return best ? (
              <>
                {best.offer.title}: <Money value={best.monthly} />
              </>
            ) : (
              '–'
            );
          }
        ),
      ],
    },
    {
      title: t('performance'),
      rows: [
        row('sec0to100', (x) => unit(x.acceleration, 's')),
        row('power', (x) => unit(x.power, 'kW')),
        row('torque', (x) => unit(x.torque, 'Nm')),
        row('topSpeed', (x) => unit(x.topSpeed, 'km/h')),
        row('drive', (x) => x.drive),
      ],
    },
    {
      title: t('rangeAndFuel'),
      rows: [
        ...petrolRow('fuel', (x) => unit(x.fuel, 'L/100 km')),
        ...electricRow('rangeTarget', (x) => unit(x.range, 'km')),
        ...electricRow('battery', (x) => unit(x.batteryUsable, 'kWh')),
        ...electricRow('tenToEighty', (x) => unit(x.dcTime, 'min')),
      ],
    },
    {
      title: t('size'),
      rows: [
        row('length', (x) => unit(x.model.length, 'mm')),
        row('height', (x) => unit(x.model.height, 'mm')),
        row('seats', (x) => x.model.seats),
        row('luggage', (x) => unit(x.model.cargo, 'L')),
      ],
    },
    {
      title: t('equipment'),
      rows: features.map((feature) => {
        const state = (x: Trim) =>
          x.standard.includes(feature.key)
            ? 'standard'
            : x.optional.includes(feature.key)
              ? 'optional'
              : 'notAvailable';
        return {
          ...row(feature.key, state, (x) => (
            <span className={`is-${state(x)}`}>{t(state(x))}</span>
          )),
          label: feature.key,
        };
      }),
    },
  ];

  return (
    <section
      className={`component avercore av-compare ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
    >
      <div className="av-stage av-compare__top">
        <div className="av-container">
          <h1>{t('compareTitle')}</h1>
          <div className="av-chips" role="group" aria-label={t('suggested')}>
            {suggestedPairs(models).map((pair) => (
              <button
                key={pair.map((trim) => trim.key).join()}
                type="button"
                aria-pressed={pair.map((trim) => trim.key).join() === keys.join()}
                onClick={() => setChoices({ compare: pair.map((trim) => trim.key) })}
              >
                <Ltr>{pair.map(trimName).join(' / ')}</Ltr>
              </button>
            ))}
          </div>
          <div className="av-deck" style={{ ['--cars' as string]: Math.min(3, trims.length + 1) }}>
            {[...trims, ...(trims.length < 3 ? [null] : [])].map((trim, index) => (
              <div key={trim?.key || 'add'} className={trim ? '' : 'is-empty'}>
                <Picture
                  field={trim?.model.images.side}
                  alt={trim?.model.name}
                  sizes="(min-width: 900px) 30vw, 45vw"
                />
                <label>
                  <span className="av-hidden">
                    {t('chooseCar')} {index + 1}
                  </span>
                  <select
                    value={trim?.key || ''}
                    onChange={(event) =>
                      trim
                        ? change(index, event.target.value)
                        : setChoices({ compare: [...keys, event.target.value] })
                    }
                  >
                    {!trim && <option value="">{t('addCar')}</option>}
                    {allTrims(models).map((item) => (
                      <option
                        key={item.key}
                        value={item.key}
                        disabled={keys.includes(item.key) && item !== trim}
                      >
                        {trimName(item)}
                      </option>
                    ))}
                  </select>
                </label>
                {trim && (
                  <>
                    <p>
                      <Money value={trim.price[market.key]} />
                    </p>
                    <div className="av-actions">
                      <Anchor className="av-button" href={`/test-drive?car=${trim.key}`}>
                        {t('testDrive')}
                      </Anchor>
                      {trims.length > 1 && (
                        <button type="button" className="av-link" onClick={() => change(index, '')}>
                          {t('remove')}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          {trims.length > 1 && <Summary a={trims[0]} b={trims[1]} />}
        </div>
      </div>
      <div className="av-container av-compare__table">
        <div className="av-toolbar">
          <label className="av-check">
            <input
              type="checkbox"
              checked={onlyDifferences}
              onChange={(event) => setOnlyDifferences(event.target.checked)}
            />
            {t('differencesOnly')}
          </label>
          <button
            type="button"
            className="av-link"
            onClick={async () => {
              const address = new URL(window.location.href);
              address.searchParams.set('cars', keys.join(','));
              try {
                await navigator.clipboard.writeText(address.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              } catch {
                setCopied(false);
              }
            }}
          >
            {t(copied ? 'copied' : 'copyLink')}
          </button>
        </div>
        <div className="av-scroll" tabIndex={0} role="region" aria-label={t('compareTitle')}>
          <table>
            <thead>
              <tr>
                <td />
                {trims.map((trim) => (
                  <th key={trim.key} scope="col">
                    <Ltr>
                      {shortName(trim.model)} {trim.name}
                    </Ltr>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => {
              const list = group.rows.filter((item) => !onlyDifferences || !item.same);
              return list.length ? (
                <tbody key={group.title}>
                  <tr className="av-group">
                    <th colSpan={trims.length + 1} scope="colgroup">
                      {group.title}
                    </th>
                  </tr>
                  {list.map((item) => (
                    <tr key={item.key} className={item.same ? '' : 'is-different'}>
                      <th scope="row">{item.label}</th>
                      {item.cells.map((cell, index) => (
                        <td key={trims[index].key}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ) : null;
            })}
          </table>
        </div>
        <p className="av-small">{t('targetsNote')}</p>
      </div>
    </section>
  );
};
