import { JSX, ReactNode, useState } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Chips,
  Disc,
  Hint,
  Money,
  Picture,
  setChoices,
  Slider,
  useCatalog,
  useChoices,
  useCountry,
  usePageName,
  useRoute,
  useT,
} from '../non-sitecore/debShared';
import {
  amount,
  cashflow,
  cashLines,
  checklistLines,
  Line,
  LINES,
  loanLines,
  owed,
  payment,
  points,
  pointsLines,
  saved,
  savingsLines,
} from '../non-sitecore/debMath';

export type DebDialHeroProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Summary?: Field<string>;
    Image?: ImageField;
    /** One or two of: savings, loan, home-loan, cashflow, points, checklist */
    Modes?: Field<string>;
    PrimaryLink?: LinkField;
    SecondaryLink?: LinkField;
  };
};

/** Slider limits before the country's scale, and where the dial opens: data/tools.json > dial */
const MODES = {
  savings: {
    label: 'modeSavings',
    amount: 'savedMonthly',
    min: 200,
    max: 5000,
    step: 100,
    start: 1000,
    at: 48,
  },
  loan: {
    label: 'modeLoan',
    amount: 'loanAmount',
    min: 20000,
    max: 500000,
    step: 10000,
    start: 100000,
    at: 12,
  },
  'home-loan': {
    label: 'modeHomeLoan',
    amount: 'loanAmount',
    min: 200000,
    max: 5000000,
    step: 50000,
    start: 1000000,
    at: 60,
  },
  cashflow: {
    label: 'modeCashflow',
    amount: 'monthlySales',
    min: 10000,
    max: 300000,
    step: 5000,
    start: 60000,
    at: 25,
  },
  points: {
    label: 'modePoints',
    amount: 'monthlySpending',
    min: 500,
    max: 20000,
    step: 500,
    start: 3000,
    at: 12,
  },
  checklist: {
    label: 'modeChecklist',
    amount: '',
    min: 0,
    max: 0,
    step: 0,
    start: 0,
    at: 0,
  },
} as const;
type Mode = keyof typeof MODES;
type View = { lines: Line[]; mark: number | null; small: string; big: string; extra?: ReactNode };
const STEPS = [true, true, false, false, false];
const HOME_MONTHS = 240;

const Dial = ({
  modes,
  image,
  children,
  actions,
}: {
  modes: Mode[];
  image?: ImageField;
  children: ReactNode;
  actions: ReactNode;
}): JSX.Element => {
  const t = useT();
  const { loans } = useCatalog();
  const { scale, currency, savingsRate, key: country } = useCountry();
  const { done = STEPS } = useChoices();
  const [mode, setMode] = useState<Mode>(modes[0]);
  const spec = MODES[mode];
  const [value, setValue] = useState<number>(spec.start * scale);
  const [at, setAt] = useState<number>(spec.at);
  const choose = (next: Mode) => {
    setMode(next);
    setValue(MODES[next].start * scale);
    setAt(MODES[next].at);
  };
  const money = (number: number) => amount(number, currency);
  const rateOf = (key: string) => loans.find((loan) => loan.key === key)?.rate[country] || 0;

  const view = ((): View => {
    if (mode === 'savings')
      return {
        lines: savingsLines(value, savingsRate),
        mark: at - 1,
        small: t('savedAfter', { n: at }),
        big: money(saved(value, savingsRate, at)),
      };
    if (mode === 'loan' || mode === 'home-loan') {
      const isHome = mode === 'home-loan';
      const months = isHome ? HOME_MONTHS : LINES;
      const rate = rateOf(isHome ? 'home-loan' : 'personal-loan');
      return {
        lines: loanLines(value, rate, months),
        mark: isHome ? at / 4 - 1 : at - 1,
        small: isHome ? t('toRepayYears', { n: at / 12 }) : t('toRepayAfter', { n: at }),
        big: money(owed(value, rate, months, at)),
        extra: (
          <>
            {t('monthlyPayment')}: <Money value={payment(value, rate, months)} />
          </>
        ),
      };
    }
    if (mode === 'cashflow') {
      const days = cashflow(value);
      return {
        lines: cashLines(value),
        mark: at - 1,
        small: t('cashOnDay', { n: at }),
        big: money(days[at - 1]),
        extra: t('tightDays', { n: days.filter((day) => day < value * 0.1).length }),
      };
    }
    if (mode === 'points')
      return {
        lines: pointsLines(),
        mark: at - 1,
        small: t('pointsAfter', { n: at }),
        big: amount(points(value, scale, 2, at)),
        extra: t('pointsNote'),
      };
    return {
      lines: checklistLines(done),
      mark: null,
      small: t('modeChecklist'),
      big: t('stepsDone', { n: done.filter(Boolean).length }),
    };
  })();

  const position =
    mode === 'home-loan'
      ? { label: 'yearOnDial', min: 12, max: HOME_MONTHS, step: 12, n: at / 12, total: 20 }
      : {
          label: mode === 'cashflow' ? 'dayOnDial' : 'monthOnDial',
          min: 1,
          max: LINES,
          step: 1,
          n: at,
          total: LINES,
        };
  const place = t('ofTotal', { n: position.n, total: position.total });
  return (
    <div>
      <div>
        {children}
        {modes.length > 1 && (
          <Chips
            label={t('whatToDo')}
            options={modes.map((item) => ({ value: item, label: t(MODES[item].label) }))}
            value={mode}
            onChange={choose}
          />
        )}
        {mode === 'checklist' ? (
          <div className="deb-steps5" role="group" aria-label={t('modeChecklist')}>
            {done.map((isDone, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={isDone}
                onClick={() => setChoices({ done: done.map((x, i) => (i === index ? !x : x)) })}
              >
                {t(`week${index + 1}`)}
              </button>
            ))}
          </div>
        ) : (
          <>
            <Slider
              id="deb-dial-amount"
              label={t(spec.amount)}
              output={<Money value={value} />}
              spoken={money(value)}
              min={spec.min * scale}
              max={spec.max * scale}
              step={spec.step * scale}
              value={value}
              onChange={setValue}
            />
            <Slider
              id="deb-dial-position"
              label={t(position.label)}
              output={place}
              spoken={place}
              min={position.min}
              max={position.max}
              step={position.step}
              value={at}
              onChange={setAt}
            />
          </>
        )}
        {view.extra && <p className="deb-small">{view.extra}</p>}
        {actions}
      </div>
      <Disc lines={view.lines} mark={view.mark} label={`${view.small}: ${view.big}`}>
        <Picture field={image} className="deb-disc__photo" priority />
        <div className="deb-disc__pill" aria-live="polite">
          <span>{view.small}</span>
          <strong>
            <bdi dir={mode === 'checklist' ? undefined : 'ltr'}>{view.big}</bdi>
          </strong>
        </div>
      </Disc>
    </div>
  );
};

/** The signature of the site. Page versions swap its datasource for each audience. */
export const Default = (props: DebDialHeroProps): JSX.Element => {
  const { fields, params } = props;
  const country = useCountry();
  const { current } = useRoute();
  const pageName = usePageName();
  if (!fields?.Headline) return <Hint name="DEB Dial Hero" />;
  const chosen = (fields.Modes?.value || '')
    .split(',')
    .map((mode) => mode.trim())
    .filter((mode): mode is Mode => mode in MODES);
  const modes: Mode[] = chosen.length ? chosen : ['savings'];
  const isHome = current === '/' || pageName === 'Home';
  return (
    <section
      className={`component deb deb-dial ${params.styles ?? ''}`}
      id={params.RenderingIdentifier || 'dial'}
    >
      {/* A new country or another version starts the dial again with its own amounts */}
      <Dial
        key={`${country.key}-${modes.join()}`}
        modes={modes}
        image={fields.Image}
        actions={<Actions primary={fields.PrimaryLink} secondary={fields.SecondaryLink} />}
      >
        <ContentSdkText tag={isHome ? 'h1' : 'h2'} field={fields.Headline} />
        <ContentSdkText tag="p" className="deb-dial__summary" field={fields.Summary} />
      </Dial>
    </section>
  );
};
