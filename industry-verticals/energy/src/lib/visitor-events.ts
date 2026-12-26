/**
 * Read-only observer for the Visitor Data Panel. It keeps a copy of the events this page sends to
 * SitecoreAI, for the current browser tab only. It never sends or changes a request.
 */
export type VisitorEvent = {
  id: string;
  time: string;
  type: string;
  page: string;
  data: Record<string, unknown>;
  answer?: unknown;
  status?: number;
};
export type VisitorVisit = { referrer: string; utm: Record<string, string> };

const EVENTS_KEY = 'visitor-panel-events';
const VISIT_KEY = 'visitor-panel-visit';
const IDENTITY_KEY = 'visitor-panel-identity';
const CHANGE = 'visitor-panel:change';
const MAX_EVENTS = 50;
const EVENT_URL = /\/v1\/events\/[^?]*\/events(?:\?|$)/;
export const CLIENT_COOKIE = 'sc_cid';
export const PROFILE_COOKIE = 'sc_cid_personalize';

const read = <T>(store: () => Storage, key: string, fallback: T): T => {
  try {
    return (JSON.parse(store().getItem(key) || 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (store: () => Storage, key: string, value: unknown): void => {
  try {
    if (value === null) store().removeItem(key);
    else store().setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked: the panel then shows nothing extra
  }
  window.dispatchEvent(new Event(CHANGE));
};
const session = () => window.sessionStorage;
const local = () => window.localStorage;

export const readCookie = (name: string): string =>
  document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1] || '';

export const getEvents = (): VisitorEvent[] => read<VisitorEvent[]>(session, EVENTS_KEY, []);
export const getVisit = (): VisitorVisit =>
  read<VisitorVisit>(session, VISIT_KEY, { referrer: '', utm: {} });

/** Name given in "Identify me", as long as the browser still has the same client ID */
export const getIdentity = (): string => {
  const saved = read<{ clientId: string; name: string } | null>(local, IDENTITY_KEY, null);
  return saved && saved.clientId === readCookie(CLIENT_COOKIE) ? saved.name : '';
};
export const saveIdentity = (name: string): void =>
  write(local, IDENTITY_KEY, { clientId: readCookie(CLIENT_COOKIE), name });

export const onVisitorChange = (listener: () => void): (() => void) => {
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
};

const patch = (id: string, change: Partial<VisitorEvent>): void =>
  write(
    session,
    EVENTS_KEY,
    getEvents().map((item) => (item.id === id ? { ...item, ...change } : item))
  );

const record = (body: unknown): string => {
  try {
    const data = JSON.parse(String(body)) as Record<string, unknown>;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item: VisitorEvent = {
      id,
      time: new Date().toISOString(),
      type: String(data.type || 'EVENT'),
      page: String(data.page || ''),
      data,
    };
    write(session, EVENTS_KEY, [item, ...getEvents()].slice(0, MAX_EVENTS));
    return id;
  } catch {
    return '';
  }
};

const rememberVisit = (): void => {
  const utm: Record<string, string> = {};
  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (key.startsWith('utm_')) utm[key.slice(4)] = value;
  });
  const known = read<VisitorVisit | null>(session, VISIT_KEY, null);
  if (known && !Object.keys(utm).length) return;
  const outside = document.referrer && !document.referrer.startsWith(window.location.origin);
  write(session, VISIT_KEY, {
    referrer: outside ? new URL(document.referrer).hostname : known?.referrer || '',
    utm: Object.keys(utm).length ? utm : known?.utm || {},
  });
};

type ObservedWindow = Window & { visitorPanelObserver?: boolean };

/** Starts once per page load. Call it in a layout effect, before the first page view is sent. */
export const observeVisitorEvents = (): void => {
  const target = window as ObservedWindow;
  rememberVisit();
  if (target.visitorPanelObserver) return;
  target.visitorPanelObserver = true;
  const original = window.fetch;
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const [input, init] = args;
    const url = input instanceof Request ? input.url : String(input);
    const id = EVENT_URL.test(url) && typeof init?.body === 'string' ? record(init.body) : '';
    if (!id) return original.apply(window, args);
    try {
      const response = await original.apply(window, args);
      response
        .clone()
        .json()
        .then((answer: unknown) => patch(id, { answer, status: response.status }))
        .catch(() => patch(id, { status: response.status }));
      return response;
    } catch (error) {
      patch(id, { status: 0 });
      throw error;
    }
  };
};

/** Forgets this browser's visitor. The profile itself stays in SitecoreAI. */
export const forgetVisitor = (): void => {
  const host = window.location.hostname.replace(/^www\./, '');
  [CLIENT_COOKIE, PROFILE_COOKIE].forEach((name) => {
    ['', `; Domain=${host}`].forEach((domain) => {
      document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=None; Secure${domain}`;
    });
  });
  write(session, EVENTS_KEY, null);
  write(session, VISIT_KEY, null);
  write(local, IDENTITY_KEY, null);
};
