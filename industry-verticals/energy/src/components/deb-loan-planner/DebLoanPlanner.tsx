import { JSX, useState } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Chips,
  Disc,
  Hint,
  Loan,
  Ltr,
  Money,
  Slider,
  ToolFields,
  useCatalog,
  useCountry,
  usePageName,
  useT,
} from '../non-sitecore/debShared';
import { amount, loanLines, owed, payment } from '../non-sitecore/debMath';

export type DebLoanPlannerProps = ComponentProps & { fields?: ToolFields };

const Planner = ({
  fields,
  loans,
  fixed,
}: {
  fields: ToolFields;
  loans: Loan[];
  fixed?: Loan;
}): JSX.Element => {
  const t = useT();
  const { key: country, scale, currency } = useCountry();
  const [loan, setLoan] = useState<Loan>(fixed || loans[0]);
  const startMonths = (item: Loan) => (item.maxMonths === 60 ? 36 : 240);
  const [value, setValue] = useState(loan.defaultAmount * scale);
  const [months, setMonths] = useState(startMonths(loan));
  const choose = (key: string) => {
    const next = loans.find((item) => item.key === key) || loans[0];
    setLoan(next);
    setValue(next.defaultAmount * scale);
    setMonths(startMonths(next));
  };
  const rate = loan.rate[country];
  const monthly = payment(value, rate, months);
  const years = Array.from({ length: months / 12 }, (_, index) => index + 1);
  const period =
    months > 60
      ? t(months <= 120 ? 'yearsFew' : 'years', { n: months / 12 })
      : t('months', { n: months });
  return (
    <>
      <div className="deb-pair">
        <div>
          <ContentSdkText tag="h2" field={fields.Title} />
          <ContentSdkText tag="p" className="deb-intro" field={fields.Intro} />
          <div style={{ marginTop: 28 }}>
            {!fixed && (
              <Chips
                label={t('loanType')}
                options={loans.map((item) => ({ value: item.key, label: item.name }))}
                value={loan.key}
                onChange={choose}
              />
            )}
            <Slider
              id="deb-loan-amount"
              label={t('loanAmount')}
              output={<Money value={value} />}
              spoken={amount(value, currency)}
              min={loan.minAmount * scale}
              max={loan.maxAmount * scale}
              step={(loan.maxAmount > 1e6 ? 50000 : 10000) * scale}
              value={value}
              onChange={setValue}
            />
            <Slider
              id="deb-loan-months"
              label={t('timeToRepay')}
              output={period}
              spoken={period}
              min={12}
              max={loan.maxMonths}
              step={12}
              value={months}
              onChange={setMonths}
            />
          </div>
          <dl className="deb-figures">
            <div>
              <dt>{t('exampleRate')}</dt>
              <dd>
                <Ltr>{rate}%</Ltr>
              </dd>
            </div>
            <div>
              <dt>{t('totalCost')}</dt>
              <dd>
                <Money value={monthly * months - value} />
              </dd>
            </div>
            <div>
              <dt>{t('totalRepaid')}</dt>
              <dd>
                <Money value={monthly * months} />
              </dd>
            </div>
          </dl>
          <Actions primary={fields.Link} />
        </div>
        <Disc
          lines={loanLines(value, rate, months)}
          label={`${t('monthlyPayment')}: ${amount(monthly, currency)}`}
        >
          <div className="deb-disc__middle" aria-live="polite">
            <span>{t('monthlyPayment')}</span>
            <strong style={{ fontSize: 'clamp(28px, 3.6vw, 52px)', fontWeight: 300 }}>
              <Money value={monthly} />
            </strong>
            <span className="deb-small">{t('exampleFigures')}</span>
          </div>
        </Disc>
      </div>
      <details className="deb-questions" id="plan" style={{ marginTop: 40 }}>
        <summary>{t('yearByYear')}</summary>
        <table className="deb-table">
          <thead>
            <tr>
              <th scope="col">{t('year')}</th>
              <th scope="col">{t('paidThisYear')}</th>
              <th scope="col">{t('interest')}</th>
              <th scope="col">{t('stillOwed')}</th>
            </tr>
          </thead>
          <tbody>
            {years.map((year) => {
              const before = owed(value, rate, months, 12 * year - 12);
              const after = owed(value, rate, months, 12 * year);
              return (
                <tr key={year}>
                  <th scope="row">{year}</th>
                  <td>
                    <Money value={12 * monthly} />
                  </td>
                  <td>
                    <Money value={12 * monthly - (before - after)} />
                  </td>
                  <td>
                    <Money value={after} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </>
  );
};

/** On a loan page the type is fixed by the page name. The Link is the button of the loan button test. */
export const Default = (props: DebLoanPlannerProps): JSX.Element => {
  const { fields, params } = props;
  const { loans } = useCatalog();
  const country = useCountry();
  const pageName = usePageName();
  if (!fields?.Title || !loans.length) return <Hint name="DEB Loan Planner" />;
  return (
    <section
      className={`component deb deb-section ${params.styles ?? ''}`}
      id={params.RenderingIdentifier || 'planner'}
    >
      <Planner
        key={country.key}
        fields={fields}
        loans={loans}
        fixed={loans.find((loan) => loan.key === pageName)}
      />
    </section>
  );
};
