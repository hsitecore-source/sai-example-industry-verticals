import { JSX, useEffect, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  Chips,
  Hint,
  Ltr,
  Section,
  useCatalog,
  useMarket,
  useRoute,
  useT,
} from '../non-sitecore/avercoreShared';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
type Slot = { days: number[]; label: string[]; open: string; close: string };

/** "mon-sat 10:00-19:00; sun 12:00-18:00" */
const parse = (schedule: string): Slot[] =>
  schedule
    .split(';')
    .map((part) => part.trim().match(/^(\w{3})(?:-(\w{3}))?\s+(\d\d:\d\d)-(\d\d:\d\d)$/))
    .filter((match): match is RegExpMatchArray => !!match)
    .map(([, from, to = from, open, close]) => {
      const days = [DAYS.indexOf(from)];
      while (days[days.length - 1] !== DAYS.indexOf(to) && days.length < 7)
        days.push((days[days.length - 1] + 1) % 7);
      return { days, label: from === to ? [from] : [from, to], open, close };
    });

const isOpen = (slots: Slot[], timeZone: string): boolean => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value])
  );
  const day = DAYS.indexOf(parts.weekday.toLowerCase());
  const time = `${parts.hour}:${parts.minute}`;
  return slots.some((slot) => slot.days.includes(day) && slot.open <= time && time < slot.close);
};

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const market = useMarket();
  const { isArabic } = useRoute();
  const { showrooms } = useCatalog();
  const [city, setCity] = useState('all');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => setCity('all'), [market.key]);
  if (!showrooms.length) return <Hint name="Avercore Showroom Finder" />;
  const local = showrooms.filter((item) => item.market === market.key);
  const list = local.filter((item) => city === 'all' || item.city === city);
  const dayName = (day: string) =>
    new Intl.DateTimeFormat(isArabic ? 'ar-EG' : 'en-GB', {
      weekday: isArabic ? 'long' : 'short',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2027, 0, 3 + DAYS.indexOf(day))));
  return (
    <Section
      params={props.params}
      name="showrooms"
      id="showrooms"
      title={
        <>
          {t('showroomsIn')} {market.name}
        </>
      }
    >
      <Chips
        label={t('city')}
        value={city}
        onChange={setCity}
        options={[
          { value: 'all', label: t('allCities') },
          ...local.map((item) => ({ value: item.city, label: item.city })),
        ]}
      />
      <div className="av-cards">
        {list.map((item) => {
          const slots = parse(item.schedule);
          const open = ready && isOpen(slots, market.timeZone);
          return (
            <article className="av-card" key={item.key}>
              <h3>{item.name}</h3>
              {ready && (
                <p className={`av-status ${open ? 'is-open' : ''}`}>
                  {t(open ? 'openNow' : 'closedNow')}
                </p>
              )}
              <p>{item.address}</p>
              <ul className="av-hours">
                {slots.map((slot) => (
                  <li key={slot.label.join()}>
                    <span>{slot.label.map(dayName).join(isArabic ? ' إلى ' : ' to ')}</span>
                    <Ltr>
                      {slot.open}–{slot.close}
                    </Ltr>
                  </li>
                ))}
              </ul>
              <Anchor className="av-button" href={`/test-drive?showroom=${item.key}`}>
                {t('bookTestDrive')}
              </Anchor>
            </article>
          );
        })}
      </div>
      <p className="av-small">
        {t('contactNote')} <Ltr>enquiries@avercore.example</Ltr>
      </p>
    </Section>
  );
};
