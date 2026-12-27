import { JSX, useState } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  FieldLink,
  Hint,
  Section,
  Select,
  ToolFields,
  useCatalog,
  useCountry,
  useT,
} from '../non-sitecore/debShared';
import { amount, fit, payment } from '../non-sitecore/debMath';

export type DebEligibilityCheckProps = ComponentProps & { fields?: ToolFields };

/** Ranges and the middle of each range, before the country's scale: data/tools.json > eligibility */
type Band = { from: number; to: number | null; middle: number };
const INCOME: Band[] = [
  { from: 0, to: 8000, middle: 6000 },
  { from: 8000, to: 15000, middle: 11500 },
  { from: 15000, to: 25000, middle: 20000 },
  { from: 25000, to: 40000, middle: 32500 },
  { from: 40000, to: null, middle: 50000 },
];
const OTHER: Band[] = [
  { from: 0, to: 0, middle: 0 },
  { from: 0, to: 1000, middle: 500 },
  { from: 1000, to: 3000, middle: 2000 },
  { from: 3000, to: null, middle: 4000 },
];

/** Ranges only: nothing is stored or sent, and the answer is never an approval */
export const Default = (props: DebEligibilityCheckProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { key: country, scale, currency } = useCountry();
  const { loans } = useCatalog();
  const [type, setType] = useState('');
  const [income, setIncome] = useState(1);
  const [other, setOther] = useState(0);
  if (!fields?.Title || !loans.length) return <Hint name="DEB Eligibility Check" />;
  const loan = loans.find((item) => item.key === type) || loans[0];
  const monthly = payment(
    loan.defaultAmount * scale,
    loan.rate[country],
    loan.maxMonths === 60 ? 36 : 240
  );
  const { share, result } = fit(
    monthly,
    OTHER[other].middle * scale,
    INCOME[income].middle * scale
  );
  const options = (bands: Band[]) =>
    bands.map(({ from, to }, index) => {
      const [a, b] = [amount(from * scale), amount((to || 0) * scale)];
      const label =
        to === 0
          ? t('noPayments')
          : to === null
            ? t('moreThan', { a })
            : from === 0
              ? t('upTo', { b })
              : t('between', { a, b });
      return { value: String(index), label };
    });
  return (
    <Section params={params} tone="lilac" id="check">
      <div className="deb-pair">
        <div>
          <ContentSdkText tag="h2" field={fields.Title} />
          <ContentSdkText tag="p" className="deb-intro" field={fields.Intro} />
          <Select
            id="deb-check-loan"
            label={t('loanType')}
            options={loans.map((item) => ({
              value: item.key,
              label: `${item.name}, ${amount(item.defaultAmount * scale, currency)}`,
            }))}
            value={loan.key}
            onChange={setType}
          />
          <Select
            id="deb-check-income"
            label={t('income')}
            options={options(INCOME)}
            value={String(income)}
            onChange={(value) => setIncome(Number(value))}
          />
          <Select
            id="deb-check-other"
            label={t('otherPayments')}
            options={options(OTHER)}
            value={String(other)}
            onChange={(value) => setOther(Number(value))}
          />
        </div>
        <div className="deb-panel deb-result" aria-live="polite">
          <h3 style={{ fontSize: 36, fontWeight: 300 }}>{t(result)}</h3>
          <p>{t('checkResult', { n: share })}</p>
          <p className="deb-small">{t('checkNote')}</p>
          <div className="deb-actions" style={{ justifyContent: 'center', margin: 0 }}>
            <FieldLink field={fields.Link} />
          </div>
        </div>
      </div>
    </Section>
  );
};
