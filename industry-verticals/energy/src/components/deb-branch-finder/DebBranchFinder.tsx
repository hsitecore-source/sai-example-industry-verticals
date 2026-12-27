import { JSX, useState, useSyncExternalStore } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Actions,
  Chips,
  Hint,
  Section,
  SectionHead,
  ToolFields,
  useCatalog,
  useCountry,
  useRoute,
  useT,
} from '../non-sitecore/debShared';

export type DebBranchFinderProps = ComponentProps & { fields?: ToolFields };

const SERVICES: Record<string, string> = {
  account: 'svcAccount',
  loans: 'svcLoans',
  business: 'svcBusiness',
  cash: 'svcCash',
  access: 'svcAccess',
};
/** 09:00 to 17:00, by the branch's own time zone: data/tools.json > branches */
const HOURS: Record<string, { zone: string; days: string[] }> = {
  ae: { zone: 'Asia/Dubai', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
  eg: { zone: 'Africa/Cairo', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'] },
  sa: { zone: 'Asia/Riyadh', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'] },
};
const isOpen = (country: string): boolean => {
  const { zone, days } = HOURS[country] || HOURS.ae;
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
    timeZone: zone,
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value || '';
  const hour = Number(part('hour'));
  return days.includes(part('weekday')) && hour >= 9 && hour < 17;
};
const everyMinute = (listener: () => void) => {
  const timer = setInterval(listener, 60000);
  return () => clearInterval(timer);
};

export const Default = (props: DebBranchFinderProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { isArabic } = useRoute();
  const { key: country } = useCountry();
  const { branches } = useCatalog();
  const [service, setService] = useState('');
  // The time is only known in the browser, so the server leaves the open or closed label out
  const open = useSyncExternalStore<boolean | null>(
    everyMinute,
    () => isOpen(country),
    () => null
  );
  if (!fields?.Title || !branches.length) return <Hint name="DEB Branch Finder" />;
  const list = branches.filter(
    (branch) => branch.country === country && (!service || branch.services.includes(service))
  );
  const comma = isArabic ? '، ' : ', ';
  return (
    <Section params={params}>
      <SectionHead title={fields.Title} intro={fields.Intro} />
      <Chips
        label={t('service')}
        options={[
          { value: '', label: t('any') },
          ...Object.entries(SERVICES).map(([value, label]) => ({ value, label: t(label) })),
        ]}
        value={service}
        onChange={setService}
      />
      <div className="deb-grid" style={{ marginTop: 32 }} aria-live="polite">
        {list.map((branch) => (
          <article className="deb-panel deb-branch" key={branch.key}>
            {open !== null && (
              <span className={`deb-tag ${open ? '' : 'is-closed'}`}>
                {t(open ? 'openNow' : 'closedNow')}
              </span>
            )}
            <h3 style={{ marginTop: 14 }}>{branch.name}</h3>
            <p>{[branch.address, branch.city].join(comma)}</p>
            <p className="deb-small" style={{ marginTop: 12 }}>
              {branch.hours}
            </p>
            <p className="deb-small" style={{ marginTop: 12 }}>
              {branch.services.map((item) => t(SERVICES[item] || item)).join(comma)}
            </p>
          </article>
        ))}
        {!list.length && <p>{t('noBranches')}</p>}
      </div>
      <Actions primary={fields.Link} />
    </Section>
  );
};
