/** All DEB calculations. No React, no page access. Check values: data/tools.json > checks. */
export type CountryKey = 'ae' | 'eg' | 'sa';
export type Line = { base: number; extra: number };
export const LINES = 60;
export const R0 = 212;
export const LENGTH = 112;

export const payment = (amount: number, yearlyRate: number, months: number): number => {
  const r = yearlyRate / 1200;
  return r ? (amount * r) / (1 - Math.pow(1 + r, -months)) : amount / months;
};
export const owed = (amount: number, yearlyRate: number, months: number, after: number): number => {
  const r = yearlyRate / 1200;
  const grown = Math.pow(1 + r, after);
  return Math.max(0, amount * grown - (payment(amount, yearlyRate, months) * (grown - 1)) / r);
};
export const saved = (monthly: number, yearlyRate: number, after: number): number => {
  const r = yearlyRate / 1200;
  return r ? (monthly * (Math.pow(1 + r, after) - 1)) / r : monthly * after;
};
export const points = (spending: number, scale: number, per10: number, months: number): number =>
  (spending / scale / 10) * per10 * months;

/** Sixty days of an invented small business */
export const cashflow = (sales: number): number[] => {
  let balance = 0.15 * sales;
  return Array.from({ length: LINES }, (_, index) => {
    const day = index + 1;
    if (day % 7) balance += sales / 26;
    if (day === 1 || day === 31) balance -= 0.1 * sales;
    if ([10, 20, 40, 50].includes(day)) balance -= 0.2 * sales;
    if (day === 25 || day === 55) balance -= 0.45 * sales;
    return balance;
  });
};

/** Line lengths from 0 to 1. extra is drawn in peach, from base outwards. */
export const savingsLines = (monthly: number, rate: number): Line[] => {
  const top = saved(monthly, rate, LINES);
  return Array.from({ length: LINES }, (_, i) => {
    const own = (monthly * (i + 1)) / top;
    return {
      base: own,
      extra: Math.max(0, saved(monthly, rate, i + 1) / top - own),
    };
  });
};
export const loanLines = (amount: number, rate: number, months: number): Line[] =>
  Array.from({ length: LINES }, (_, i) => ({
    base: owed(amount, rate, months, Math.round(((i + 1) * months) / LINES)) / amount,
    extra: 0,
  }));
export const cashLines = (sales: number): Line[] => {
  const days = cashflow(sales);
  const top = Math.max(...days);
  return days.map((value) =>
    value < 0.1 * sales
      ? { base: 0, extra: Math.max(0.06, value / top) }
      : { base: value / top, extra: 0 }
  );
};
export const pointsLines = (): Line[] =>
  Array.from({ length: LINES }, (_, i) => ({
    base: (i + 1) / LINES,
    extra: 0,
  }));
export const checklistLines = (done: boolean[]): Line[] =>
  Array.from({ length: LINES }, (_, i) =>
    done[Math.floor(i / 12)] ? { base: 0, extra: 1 } : { base: 0.3, extra: 0 }
  );

/** SVG path of one line. Line 0 starts at the top and the dial runs clockwise in both languages. */
export const segment = (index: number, from: number, to: number): string => {
  const turn = ((index + 0.5) / LINES) * 2 * Math.PI - Math.PI / 2;
  const [x, y] = [Math.cos(turn), Math.sin(turn)];
  const at = (length: number) => R0 + length * LENGTH;
  return `M${(x * at(from)).toFixed(1)} ${(y * at(from)).toFixed(1)}L${(x * at(to)).toFixed(1)} ${(y * at(to)).toFixed(1)}`;
};
export const dialPaths = (lines: Line[], chosen: number | null) => {
  const paths = { base: '', extra: '', hand: '' };
  lines.forEach((line, i) => {
    const end = line.base + line.extra;
    if (i === chosen) paths.hand += segment(i, 0, Math.max(end, 0.03));
    else if (line.base > 0) paths.base += segment(i, 0, line.base);
    if (line.extra > 0.01 && i !== chosen) paths.extra += segment(i, line.base, end);
  });
  return paths;
};

export type Fit = 'comfortable' | 'tight' | 'tooHigh';
export const fit = (
  monthly: number,
  other: number,
  income: number
): { share: number; result: Fit } => {
  const share = Math.round(((monthly + other) / income) * 100);
  return {
    share,
    result: share <= 30 ? 'comfortable' : share <= 45 ? 'tight' : 'tooHigh',
  };
};

const SCORES: Record<string, Record<string, number>> = {
  q1a: { 'cashback-card': 1 },
  q1b: { 'travel-card': 1 },
  q1c: { 'travel-card': 3, 'premium-card': 1 },
  q2a: { 'cashback-card': 2 },
  q2b: { 'travel-card': 2, 'premium-card': 1 },
  q2c: { 'cashback-card': 1 },
  q3a: { 'travel-card': 2 },
  q3b: { 'cashback-card': 2 },
  q3c: { 'premium-card': 3, 'travel-card': 1, 'cashback-card': 1 },
};
export const findCard = (answers: string[], published: string[]): string => {
  const score = (card: string) => answers.reduce((sum, key) => sum + (SCORES[key]?.[card] || 0), 0);
  const order = ['cashback-card', 'travel-card', 'premium-card'].filter((key) =>
    published.includes(key)
  );
  return order.reduce((best, card) => (score(card) > score(best) ? card : best), order[0]);
};
export const monthsToGoal = (target: number, monthly: number): number =>
  Math.ceil(target / monthly);
export const amount = (value: number, currency = ''): string =>
  `${currency} ${new Intl.NumberFormat('en-US').format(Math.round(value))}`.trim();
