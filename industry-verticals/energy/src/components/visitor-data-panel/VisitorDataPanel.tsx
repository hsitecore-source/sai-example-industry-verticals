import {
  CSSProperties,
  FormEvent,
  JSX,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Text as ContentSdkText, useSitecore } from '@sitecore-content-sdk/nextjs';
import { identity } from '@sitecore-content-sdk/events';
import { ComponentProps } from 'lib/component-props';
import { Consent, consentRequired, readConsent } from 'lib/consent';
import {
  CLIENT_COOKIE,
  forgetVisitor,
  getEvents,
  getIdentity,
  getVisit,
  observeVisitorEvents,
  onVisitorChange,
  PROFILE_COOKIE,
  readCookie,
  saveIdentity,
  VisitorEvent,
  VisitorVisit,
} from 'lib/visitor-events';
import {
  linkTarget,
  plain,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnLink,
  SnTargets,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';

type PanelContent = { title: SnField; intro: SnField; links: SnTargets<SnLink> };
export type VisitorDataPanelProps = ComponentProps & { fields: SnDatasource<PanelContent> };

type Snapshot = {
  clientId: string;
  profileId: string;
  name: string;
  consent: Consent | null;
  visit: VisitorVisit;
  events: VisitorEvent[];
  device: string;
  lift: number;
};
const OPEN_KEY = 'visitor-panel-open';
const HIDDEN_KEY = 'visitor-panel-hidden';

const deviceOf = (): string => {
  const agent = navigator.userAgent;
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return 'tablet';
  return /Mobi/i.test(agent) ? 'mobile' : 'desktop';
};

const takeSnapshot = (): Snapshot => ({
  clientId: readCookie(CLIENT_COOKIE),
  profileId: readCookie(PROFILE_COOKIE),
  name: getIdentity(),
  consent: readConsent(),
  visit: getVisit(),
  events: getEvents(),
  device: deviceOf(),
  // Bars fixed to the bottom of the window (cookie banner, compare tray): the button moves above them
  lift: Math.max(
    0,
    ...[
      ...document.querySelectorAll<HTMLElement>('.sn-consent, .av-consent, .deb-consent, .av-tray'),
    ].map((bar) => bar.offsetHeight)
  ),
});

const Icon = ({ path }: { path: string }): JSX.Element => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path
      d={path}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const USER = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 20c0-3.5 3-6 7-6s7 2.5 7 6';
const CROSS = 'M6 6l12 12M18 6 6 18';

const CopyRow = ({ label, value }: { label: string; value: string }): JSX.Element => {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard access the ID can still be selected by hand
    }
  };
  return (
    <div className="visitor-panel__id">
      <span>{label}</span>
      <code dir="ltr">{value || '–'}</code>
      {value && (
        <button type="button" onClick={copy} aria-label={`${t('visitor.copy')}: ${label}`}>
          <span aria-live="polite">{t(copied ? 'visitor.copied' : 'visitor.copy')}</span>
        </button>
      )}
    </div>
  );
};

const IdentifyForm = ({ onDone }: { onDone: () => void }): JSX.Element => {
  const t = useT();
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle');
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) || '').trim();
    const email = value('email').toLowerCase();
    setState('sending');
    const answer = await identity({
      channel: 'WEB',
      currency: 'USD',
      firstName: value('firstName'),
      lastName: value('lastName'),
      email,
      identifiers: [{ id: email, provider: 'email' }],
    }).catch(() => null);
    if (!answer) {
      setState('failed');
      return;
    }
    saveIdentity(`${value('firstName')} ${value('lastName')}`);
    onDone();
  };
  return (
    <form className="visitor-panel__form" onSubmit={submit}>
      <label>
        {t('visitor.firstName')}
        <input name="firstName" required maxLength={60} autoComplete="off" />
      </label>
      <label>
        {t('visitor.lastName')}
        <input name="lastName" required maxLength={60} autoComplete="off" />
      </label>
      <label>
        {t('visitor.email')}
        <input name="email" type="email" required maxLength={120} autoComplete="off" dir="ltr" />
      </label>
      <p>{t('visitor.identifyNote')}</p>
      <button type="submit" className="visitor-panel__main" disabled={state === 'sending'}>
        {t('visitor.send')}
      </button>
      <p role="alert" className="visitor-panel__error">
        {state === 'failed' && t('visitor.identifyFailed')}
      </p>
    </form>
  );
};

const Panel = ({ content }: { content?: PanelContent | null }): JSX.Element | null => {
  const t = useT();
  const { locale, url } = useRoute();
  const { page } = useSitecore();
  const [data, setData] = useState<Snapshot | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [identifying, setIdentifying] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // Before the page's own effects, so the first page view is observed too
  useLayoutEffect(() => observeVisitorEvents(), []);

  useEffect(() => {
    const refresh = () =>
      setData((previous) => {
        const next = takeSnapshot();
        return JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
      });
    refresh();
    try {
      setOpen(sessionStorage.getItem(OPEN_KEY) === '1');
      setHidden(localStorage.getItem(HIDDEN_KEY) === '1');
    } catch {
      // Storage can be blocked: the panel starts closed
    }
    // Cookies have no change event
    const timer = window.setInterval(refresh, 1000);
    const stop = onVisitorChange(refresh);
    return () => {
      window.clearInterval(timer);
      stop();
    };
  }, []);

  const toggle = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) button.current?.focus();
    try {
      sessionStorage.setItem(OPEN_KEY, next ? '1' : '0');
    } catch {
      // Only the remembered state is lost
    }
  }, []);

  // Ctrl+Shift+Y hides or shows the button in this browser, Escape closes the panel
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) toggle(false);
      if (event.ctrlKey && event.shiftKey && event.code === 'KeyY') {
        event.preventDefault();
        setHidden(!hidden);
        try {
          localStorage.setItem(HIDDEN_KEY, hidden ? '0' : '1');
        } catch {
          // Only the remembered state is lost
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, hidden, toggle]);

  if (!data || hidden) return null;

  const allowed = !consentRequired || data.consent === 'accept';
  const { events, visit } = data;
  const variant = page.layout.sitecore.context.variantId as string | undefined;
  const personalised = !!variant && variant !== '_default';
  const variantKey = `visitor.version.${variant}`;
  const variantName = t(variantKey) === variantKey ? t('visitor.personalised') : t(variantKey);
  const cookies = !consentRequired ? 'notRequired' : data.consent || 'waiting';
  const profiles = content?.links?.targetItems?.[0];
  const profilesUrl = linkTarget(profiles?.target);

  const startAgain = () => {
    forgetVisitor();
    try {
      // Also what the site itself remembers for this visit, such as an application or compared cars
      sessionStorage.clear();
      sessionStorage.setItem(OPEN_KEY, '1');
    } catch {
      // Nothing was stored
    }
    window.location.assign(url('/'));
  };

  return (
    <div
      className={`visitor-panel is-${page.siteName}`}
      style={{ '--vp-lift': `${data.lift}px` } as CSSProperties}
    >
      {open && (
        <section
          className="visitor-panel__box"
          id="visitor-panel-box"
          role="dialog"
          aria-labelledby="visitor-panel-title"
        >
          <header>
            <h2 id="visitor-panel-title">{plain(content?.title) || t('visitor.open')}</h2>
            <button type="button" onClick={() => toggle(false)} aria-label={t('visitor.close')}>
              <Icon path={CROSS} />
            </button>
          </header>
          <div className="visitor-panel__body">
            <ContentSdkText tag="p" field={content?.intro?.jsonValue} editable={false} />

            <h3>
              {t('visitor.identity')}
              <span className={data.name ? 'visitor-panel__tag is-known' : 'visitor-panel__tag'}>
                {allowed ? data.name || t('visitor.anonymous') : t('visitor.waiting')}
              </span>
            </h3>
            {allowed ? (
              <>
                <CopyRow label={t('visitor.clientId')} value={data.clientId} />
                <CopyRow label={t('visitor.profileId')} value={data.profileId} />
              </>
            ) : (
              <p>
                {t(data.consent === 'decline' ? 'visitor.declinedNote' : 'visitor.waitingNote')}
              </p>
            )}

            <h3>
              {t('visitor.events')}
              <span className="visitor-panel__tag">{events.length}</span>
            </h3>
            {events.length ? (
              <ol>
                {events.map((item) => (
                  <li key={item.id}>
                    <details>
                      <summary>
                        <b dir="ltr">{item.type}</b>
                        <span>{item.page}</span>
                        <time dateTime={item.time} dir="ltr">
                          {new Date(item.time).toLocaleTimeString('en-GB')}
                        </time>
                      </summary>
                      <p>{t('visitor.sent')}</p>
                      <pre dir="ltr">{JSON.stringify(item.data, null, 2)}</pre>
                      {item.status !== undefined && (
                        <>
                          <p>{t('visitor.answer')}</p>
                          <pre dir="ltr">
                            {item.answer ? JSON.stringify(item.answer, null, 2) : item.status}
                          </pre>
                        </>
                      )}
                    </details>
                  </li>
                ))}
              </ol>
            ) : (
              <p>{t('visitor.noEvents')}</p>
            )}

            <h3>{t('visitor.visit')}</h3>
            <dl>
              <dt>{t('visitor.campaign')}</dt>
              <dd>{visit.utm.campaign || t('visitor.none')}</dd>
              <dt>{t('visitor.referrer')}</dt>
              <dd>{visit.referrer || visit.utm.source || t('visitor.direct')}</dd>
              <dt>{t('visitor.device')}</dt>
              <dd>{t(`visitor.device.${data.device}`)}</dd>
              <dt>{t('visitor.language')}</dt>
              <dd dir="ltr">{locale}</dd>
              <dt>{t('visitor.cookies')}</dt>
              <dd>{t(`visitor.cookies.${cookies}`)}</dd>
              <dt>{t('visitor.version')}</dt>
              <dd>{personalised ? variantName : t('visitor.standard')}</dd>
            </dl>
          </div>
          {allowed && (
            <footer>
              {identifying && (
                <IdentifyForm
                  onDone={() => {
                    setIdentifying(false);
                    setData(takeSnapshot());
                  }}
                />
              )}
              <div className="visitor-panel__actions">
                <button
                  type="button"
                  aria-expanded={identifying}
                  onClick={() => setIdentifying(!identifying)}
                >
                  {t('visitor.identify')}
                </button>
                {profilesUrl && (
                  <a href={profilesUrl} target="_blank" rel="noopener noreferrer">
                    {plain(profiles?.label)}
                  </a>
                )}
                <button type="button" onClick={startAgain}>
                  {t('visitor.newVisitor')}
                </button>
              </div>
            </footer>
          )}
        </section>
      )}
      <button
        ref={button}
        type="button"
        className="visitor-panel__toggle"
        aria-expanded={open}
        aria-controls={open ? 'visitor-panel-box' : undefined}
        aria-label={t(open ? 'visitor.close' : 'visitor.open')}
        onClick={() => toggle(!open)}
      >
        <Icon path={open ? CROSS : USER} />
        {!open && events.length > 0 && <span aria-hidden="true">{events.length}</span>}
      </button>
    </div>
  );
};

/** Demo tool: shows what this browser sends to SitecoreAI, next to the ID used to find the profile */
export const Default = (props: VisitorDataPanelProps): JSX.Element | null => {
  const { mode } = useSitecore().page;
  if (mode.isEditing) return <SnEmptyHint name="Visitor Data Panel" />;
  if (!mode.isNormal) return null;
  return <Panel content={props.fields?.data?.datasource} />;
};
