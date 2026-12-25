import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  Hint,
  Ltr,
  Money,
  monthlyFrom,
  Picture,
  Section,
  shortName,
  Slider,
  useCatalog,
  useMarket,
  useT,
} from '../non-sitecore/avercoreShared';

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models } = useCatalog();
  const [choice, setChoice] = useState<{ market: string; value: number } | null>(null);
  if (!models.length) return <Hint name="Avercore Monthly Match" />;
  const cars = models
    .map((model) => ({ model, monthly: monthlyFrom(model.trims[0], market) }))
    .sort((a, b) => a.monthly - b.monthly);
  const step = market.key === 'eg' ? 1000 : 100;
  const min = Math.floor(cars[0].monthly / step) * step;
  const max = Math.ceil(cars[cars.length - 1].monthly / step) * step;
  const budget =
    choice?.market === market.key
      ? choice.value
      : Math.ceil(cars[Math.floor(cars.length / 2)].monthly / step) * step;
  const count = cars.filter((car) => car.monthly <= budget).length;
  return (
    <Section
      params={props.params}
      name="match"
      id="match"
      tone="av-mist"
      title={t('matchTitle')}
      intro={t('matchIntro')}
    >
      <Slider
        id="av-budget"
        label={t('monthlyBudget')}
        output={
          <strong className="av-number">
            <Money value={budget} />
          </strong>
        }
        min={min}
        max={max}
        step={step}
        value={budget}
        onChange={(value) => setChoice({ market: market.key, value })}
      />
      <p aria-live="polite">{t('carsFit', { count })}</p>
      <ul className="av-match__cars">
        {cars.map(({ model, monthly }) => (
          <li key={model.key} className={monthly <= budget ? '' : 'is-over'}>
            <Anchor href={`/models/${model.key}`}>
              <Picture field={model.images.side} sizes="260px" />
              <strong>
                <Ltr>{shortName(model)}</Ltr>
              </strong>
              <Money value={monthly} />
            </Anchor>
          </li>
        ))}
      </ul>
      <p className="av-small">{t('matchNote', { deposit: market.minDeposit })}</p>
    </Section>
  );
};
