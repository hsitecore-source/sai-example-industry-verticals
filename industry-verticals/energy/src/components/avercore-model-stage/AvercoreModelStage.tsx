import { JSX, useEffect } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  Chips,
  CompareButton,
  formatNumber,
  Hint,
  Ltr,
  Money,
  monthlyFrom,
  Picture,
  setChoices,
  useChoices,
  useMarket,
  usePageModel,
  usePageTrim,
  useT,
} from '../non-sitecore/avercoreShared';

/** Opens a model page. The trim chosen here drives every section below it. */
export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const model = usePageModel();
  const trim = usePageTrim();
  const { trim: chosen } = useChoices();

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('trim');
    if (model && wanted && model.trims.some((item) => item.key === wanted))
      setChoices({ trim: { [model.key]: wanted } });
  }, [model]);

  if (!model || !trim) return <Hint name="Avercore Model Stage" />;
  const { heroEG, heroSA, hero, mobile } = model.images;
  const scene = market.key === 'eg' ? heroEG : market.key === 'sa' ? heroSA : undefined;
  const electric = model.powertrain === 'electric';
  const figures: [string, string][] = [
    [t('sec0to100'), `${trim.acceleration} s`],
    [t('power'), `${formatNumber(trim.power)} kW`],
    electric
      ? [t('rangeTarget'), `${formatNumber(trim.range)} km`]
      : [t('fuel'), `${trim.fuel} L/100 km`],
    [t('luggage'), `${formatNumber(model.cargo)} L`],
  ];
  const choose = (key: string) => {
    setChoices({ trim: { ...chosen, [model.key]: key } });
    const address = new URL(window.location.href);
    address.searchParams.set('trim', key);
    window.history.replaceState(window.history.state, '', address);
  };
  return (
    <section
      className={`component avercore av-hero av-model av-stage ${mobile && !scene ? 'has-tall' : ''} ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
    >
      <Picture field={scene || hero} alt={model.name} className="av-hero__wide" priority />
      {!scene && <Picture field={mobile} alt="" className="av-hero__tall" priority />}
      <div className="av-container">
        <div className="av-hero__text">
          <h1>
            <Ltr>{model.name}</Ltr>
          </h1>
          <p>{model.summary}</p>
          {model.trims.length > 1 && (
            <Chips
              label={t('selectTrim')}
              value={trim.key}
              onChange={choose}
              options={model.trims.map((item) => ({ value: item.key, label: item.name }))}
            />
          )}
          <p className="av-model__price" aria-live="polite">
            <strong className="av-number">
              <Money value={trim.price[market.key]} />
            </strong>
            <span>
              {t('from')} <Money value={monthlyFrom(trim, market)} /> {t('perMonth')}
            </span>
          </p>
          <div className="av-actions">
            <Anchor className="av-button" href={`/test-drive?car=${trim.key}`}>
              {t('bookTestDrive')}
            </Anchor>
            <CompareButton trim={trim} />
          </div>
        </div>
        <dl className="av-figures">
          {figures.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className="av-number">
                <Ltr>{value}</Ltr>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
