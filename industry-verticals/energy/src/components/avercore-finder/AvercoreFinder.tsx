import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  Chips,
  Hint,
  Ltr,
  Money,
  monthlyFrom,
  Picture,
  Section,
  useCatalog,
  useMarket,
  useT,
} from '../non-sitecore/avercoreShared';

type Use = 'daily' | 'sport' | 'business' | 'family';
type Power = 'petrol' | 'electric' | 'either';
const MATCHES: Record<Use, Record<Power, [string, string]>> = {
  daily: { petrol: ['2-gran', '2-coupe'], electric: ['e4', 'e5'], either: ['2-gran', 'e4'] },
  sport: { petrol: ['4-coupe', '4-cabrio'], electric: ['e4', 'e5'], either: ['4-coupe', 'e4'] },
  business: { petrol: ['5', '4-gran'], electric: ['e5', 'ex3'], either: ['5', 'e5'] },
  family: { petrol: ['4-gran', '5'], electric: ['ex3', 'e5'], either: ['ex3', '4-gran'] },
};

/** Three answers, one match and one alternative. Answers stay in this component. */
export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { models } = useCatalog();
  const [use, setUse] = useState<Use>('daily');
  const [power, setPower] = useState<Power>('either');
  const [level, setLevel] = useState('any');
  if (!models.length) return <Hint name="Avercore Finder" />;
  const costs = models.map((model) => monthlyFrom(model.trims[0], market)).sort((a, b) => a - b);
  const caps: Record<string, number> = {
    low: costs[Math.floor(costs.length / 3)],
    middle: costs[Math.floor((costs.length * 2) / 3)],
    any: Infinity,
  };
  const pair = MATCHES[use][power]
    .map((key) => models.find((model) => model.key === key))
    .filter((model) => !!model);
  const cost = (index: number) => (pair[index] ? monthlyFrom(pair[index].trims[0], market) : 0);
  // The second match goes first only when it fits the budget and the first does not
  const list = pair[1] && cost(0) > caps[level] && cost(1) <= caps[level] ? pair.reverse() : pair;
  const best = list[0];
  const over = best ? monthlyFrom(best.trims[0], market) - caps[level] : 0;
  return (
    <Section
      params={props.params}
      name="find"
      id="finder"
      title={t('finderTitle')}
      intro={t('finderIntro')}
    >
      <div className="av-finder">
        <div>
          <p className="av-label">{t('finderUse')}</p>
          <Chips<Use>
            label={t('finderUse')}
            value={use}
            onChange={setUse}
            options={(['daily', 'sport', 'business', 'family'] as Use[]).map((value) => ({
              value,
              label: t(`use_${value}`),
            }))}
          />
          <p className="av-label">{t('finderPower')}</p>
          <Chips<Power>
            label={t('finderPower')}
            value={power}
            onChange={setPower}
            options={(['either', 'petrol', 'electric'] as Power[]).map((value) => ({
              value,
              label: t(value),
            }))}
          />
          <p className="av-label">{t('finderBudget')}</p>
          <Chips
            label={t('finderBudget')}
            value={level}
            onChange={setLevel}
            options={['any', 'low', 'middle'].map((value) => ({
              value,
              label:
                value === 'any' ? (
                  t('anyBudget')
                ) : (
                  <>
                    {t('upTo')} <Money value={caps[value]} />
                  </>
                ),
            }))}
          />
        </div>
        {best && (
          <div className="av-finder__match" aria-live="polite">
            <Picture
              field={best.images.side}
              alt={best.name}
              sizes="(min-width: 900px) 50vw, 90vw"
            />
            <p className="av-label">{t('yourMatch')}</p>
            <h3>
              <Ltr>{best.name}</Ltr>
            </h3>
            <p>{best.summary}</p>
            <p>
              {t('from')}{' '}
              <strong>
                <Money value={monthlyFrom(best.trims[0], market)} />
              </strong>{' '}
              {t('perMonth')}
              {over > 0 && (
                <>
                  {' '}
                  ({t('overBudget')} <Money value={over} />)
                </>
              )}
            </p>
            <div className="av-actions">
              <Anchor className="av-button" href={`/models/${best.key}`}>
                {t('seeThisCar')}
              </Anchor>
              {list[1] && (
                <Anchor
                  className="av-link"
                  href={`/compare?cars=${best.trims[0].key},${list[1].trims[0].key}`}
                >
                  {t('compareWith')} <Ltr>{list[1].name}</Ltr>
                </Anchor>
              )}
            </div>
          </div>
        )}
      </div>
    </Section>
  );
};
