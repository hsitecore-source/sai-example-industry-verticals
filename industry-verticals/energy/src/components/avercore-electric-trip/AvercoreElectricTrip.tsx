import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Chips,
  Hint,
  Ltr,
  Picture,
  Section,
  trimName,
  useCatalog,
  useMarket,
  useT,
} from '../non-sitecore/avercoreShared';

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models, routes } = useCatalog();
  const cars = allTrims(models.filter((model) => model.powertrain === 'electric'));
  const local = routes.filter((route) => route.market === market.key);
  const [car, setCar] = useState('e5-standard');
  const [trip, setTrip] = useState('');
  const trim = cars.find((item) => item.key === car) || cars[0];
  const route = local.find((item) => item.name === trip) || local[0];
  if (!trim || !route) return <Hint name="Avercore Electric Trip" />;
  const left = Math.round((1 - route.distance / trim.range) * 100);
  const stop = left <= 10;
  return (
    <Section
      params={props.params}
      name="journey"
      id="trip"
      tone="av-stage"
      title={t('tripTitle')}
      intro={t('tripIntro')}
    >
      <div className="av-trip">
        <div>
          <p className="av-label">{t('chooseCar')}</p>
          <Chips
            label={t('chooseCar')}
            value={trim.key}
            onChange={setCar}
            options={cars.map((item) => ({
              value: item.key,
              label: <Ltr>{trimName(item)}</Ltr>,
            }))}
          />
          <p className="av-label">{t('chooseRoute')}</p>
          <Chips
            label={t('chooseRoute')}
            value={route.name}
            onChange={setTrip}
            options={local.map((item) => ({ value: item.name, label: item.name }))}
          />
        </div>
        <div className="av-trip__result" aria-live="polite">
          <Picture field={trim.model.images.side} alt={trim.model.name} sizes="420px" />
          <div className="av-battery" dir="ltr">
            <i className={stop ? 'is-low' : ''} style={{ width: `${Math.max(left, 4)}%` }} />
          </div>
          <p>
            <strong className="av-studio__monthly">
              {stop ? t('planStop') : <Ltr>{left}%</Ltr>}
            </strong>
            {!stop && <span>{t('batteryLeft')}</span>}
          </p>
          <p>
            {route.name} · <Ltr>{route.distance} km</Ltr>
          </p>
          <p className="av-charge">
            {t('tenToEighty')}{' '}
            <strong>
              <Ltr>{trim.dcTime}</Ltr> {t('minutes')}
            </strong>{' '}
            (<Ltr>{trim.dcPeak} kW</Ltr>)
          </p>
        </div>
      </div>
      <p className="av-small">{t('rangeNote')}</p>
    </Section>
  );
};
