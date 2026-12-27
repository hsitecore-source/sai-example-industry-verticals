import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  categoryLabel,
  Chips,
  Disc,
  Hint,
  isolate,
  Money,
  Section,
  SectionHead,
  Slider,
  SpendingBars,
  SPENT,
  ToolFields,
  useCatalog,
  useCountry,
  useT,
} from '../non-sitecore/debShared';
import { amount, LINES, monthsToGoal } from '../non-sitecore/debMath';

export type DebSampleDashboardProps = ComponentProps & { fields?: ToolFields };

const CATEGORIES = ['home', 'food', 'travel', 'other', 'income'];
/** Savings goal before the country's scale: data/tools.json > dashboard */
const GOAL = { target: 12000, min: 200, max: 2000, step: 100, start: 600 };

/** An invented account, always labelled as a sample. No sign-in and nothing that looks like one. */
export const Default = (props: DebSampleDashboardProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { scale, currency } = useCountry();
  const { transactions } = useCatalog();
  const [category, setCategory] = useState('');
  const [monthly, setMonthly] = useState(GOAL.start);
  if (!fields?.Title || !transactions.length) return <Hint name="DEB Sample Dashboard" />;
  const total = (list: typeof transactions) =>
    list.reduce((sum, item) => sum + item.amount, 0) * scale;
  const reached = Math.round(((monthly * 12) / GOAL.target) * LINES);
  const lines = Array.from({ length: LINES }, (_, index) =>
    index < reached ? { base: 0, extra: 0.7 } : { base: 0.25, extra: 0 }
  );
  const money = (value: number) => amount(value * scale, currency);
  return (
    <Section params={params} tone="lilac" id="dashboard">
      <SectionHead title={fields.Title} intro={fields.Intro} />
      <div className="deb-grid">
        <div className="deb-panel">
          <span className="deb-tag">{t('sampleAccount')}</span>
          <dl className="deb-figures">
            <div>
              <dt>{t('balance')}</dt>
              <dd>
                <Money value={total(transactions)} />
              </dd>
            </div>
            <div>
              <dt>{t('comingIn')}</dt>
              <dd>
                <Money value={total(transactions.filter((item) => item.amount > 0))} />
              </dd>
            </div>
            <div>
              <dt>{t('spent')}</dt>
              <dd>
                <Money value={SPENT * scale} />
              </dd>
            </div>
          </dl>
          <SpendingBars />
        </div>
        <div className="deb-panel">
          <h3>{t('savingsGoal')}</h3>
          <Disc lines={lines} label={t('savingsGoal')}>
            <div className="deb-disc__middle">
              <strong>
                <Money value={GOAL.target * scale} />
              </strong>
            </div>
          </Disc>
          <Slider
            id="deb-goal"
            label={t('savedMonthly')}
            output={<Money value={monthly * scale} />}
            spoken={money(monthly)}
            min={GOAL.min}
            max={GOAL.max}
            step={GOAL.step}
            value={monthly}
            onChange={setMonthly}
          />
          <p className="deb-small" aria-live="polite">
            {t('goalDate', {
              amount: isolate(money(monthly)),
              n: monthsToGoal(GOAL.target, monthly),
            })}
          </p>
        </div>
      </div>
      <div className="deb-panel" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 16 }}>{t('transactions')}</h3>
        <Chips
          label={t('transactions')}
          options={[
            { value: '', label: t('allCategories') },
            ...CATEGORIES.map((key) => ({ value: key, label: t(categoryLabel(key)) })),
          ]}
          value={category}
          onChange={setCategory}
        />
        <ul className="deb-rows" style={{ marginTop: 12 }}>
          {transactions
            .filter((item) => !category || item.category === category)
            .map((item) => (
              <li key={item.key}>
                <span>
                  {item.name} <span className="deb-small">{t('dayN', { n: item.day })}</span>
                </span>
                <Money value={item.amount * scale} />
              </li>
            ))}
        </ul>
      </div>
      <Actions primary={fields.Link} />
    </Section>
  );
};
