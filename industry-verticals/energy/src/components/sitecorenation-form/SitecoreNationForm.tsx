import { FormEvent, JSX, ReactNode, useEffect, useRef, useState } from 'react';
import { Field, Form as ContentSdkForm, LinkField } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DEMO_APPLICATION_KEY,
  linkTarget,
  SnEmptyHint,
  useEditing,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationFormProps = ComponentProps & {
  /** Form Ref datasource: which form to show; A/B variants swap the datasource (Test 2) */
  fields?: {
    Key?: Field<string>;
    Mode?: Field<string>;
    FormId?: Field<string>;
    SuccessLink?: LinkField;
  };
};

type Errors = Record<string, string>;
type Status = 'idle' | 'pending' | 'failure' | 'success' | 'nomatch';

/** Mock request in code: no live system, and nothing leaves the browser */
const mockRequest = (): Promise<void> =>
  new Promise((resolve, reject) =>
    setTimeout(() => (navigator.onLine ? resolve() : reject(new Error('offline'))), 700)
  );

const ErrorSummary = ({ errors }: { errors: [string, string][] }): JSX.Element | null => {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), [errors]);
  return (
    <div ref={box} className="sn-alert sn-alert--error" role="alert" tabIndex={-1}>
      <p>{t('form.errorSummary')}</p>
      <ul>
        {errors.map(([field, message]) => (
          <li key={field}>
            <a href={`#${field}`}>{message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
};

const FieldRow = ({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}): JSX.Element => (
  <div className={`sn-field ${error ? 'has-error' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {hint && (
      <p className="sn-hint" id={`${id}-hint`}>
        {hint}
      </p>
    )}
    {children}
    {error && (
      <p className="sn-field__error" id={`${id}-error`}>
        {error}
      </p>
    )}
  </div>
);

const describedBy = (id: string, hint: boolean, error?: string): string | undefined =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

/** Pending, failure and result states shared by the two mock forms */
const useMockForm = () => {
  const [errors, setErrors] = useState<[string, string][]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const submit = async (found: Errors, result: () => Status) => {
    const list = Object.entries(found);
    setErrors(list);
    if (list.length) return setStatus('idle');
    setStatus('pending');
    try {
      await mockRequest();
      setStatus(result());
    } catch {
      setStatus('failure');
    }
  };
  return { errors, byField: Object.fromEntries(errors) as Errors, status, submit };
};

const SubmitRow = ({ status, label }: { status: Status; label: string }): JSX.Element => {
  const t = useT();
  return (
    <>
      {status === 'failure' && (
        <div className="sn-alert sn-alert--error" role="alert">
          <p>{t('form.failure')}</p>
        </div>
      )}
      <button type="submit" className="sn-button" disabled={status === 'pending'}>
        {status === 'pending'
          ? t('form.submitting')
          : status === 'failure'
            ? t('form.retry')
            : label}
      </button>
    </>
  );
};

const Result = ({ children, tone }: { children: ReactNode; tone: string }): JSX.Element => {
  const t = useT();
  return (
    <div className={`sn-alert sn-alert--${tone}`} role="status">
      <span className="sn-tag">{t('label.demo')}</span>
      <p>{children}</p>
    </div>
  );
};

/** Only the demo reference SN-V-001 matches */
const LookupForm = (): JSX.Element => {
  const t = useT();
  const [reference, setReference] = useState('');
  const { errors, byField, status, submit } = useMockForm();
  const id = 'sn-reference';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = reference.trim();
    const found: Errors = {};
    if (!value) found[id] = t('form.required');
    else if (!/^SN-V-\d{3}$/.test(value)) found[id] = t('form.invalid');
    submit(found, () => (value === 'SN-V-001' ? 'success' : 'nomatch'));
  };

  return (
    <form noValidate onSubmit={onSubmit}>
      {errors.length > 0 && <ErrorSummary errors={errors} />}
      <FieldRow
        id={id}
        label={t('form.lookup.label')}
        hint={t('form.lookup.hint')}
        error={byField[id]}
      >
        <input
          id={id}
          type="text"
          dir="ltr"
          autoComplete="off"
          required
          value={reference}
          aria-invalid={!!byField[id]}
          aria-describedby={describedBy(id, true, byField[id])}
          onChange={(e) => setReference(e.target.value)}
        />
      </FieldRow>
      <SubmitRow status={status} label={t('form.lookup.submit')} />
      {status === 'success' && <Result tone="success">{t('form.lookup.success')}</Result>}
      {status === 'nomatch' && <Result tone="info">{t('form.lookup.noMatch')}</Result>}
    </form>
  );
};

const FeedbackForm = (): JSX.Element => {
  const t = useT();
  const [helpful, setHelpful] = useState('');
  const [comment, setComment] = useState('');
  const { errors, byField, status, submit } = useMockForm();
  const radio = 'sn-helpful-yes';
  const text = 'sn-comment';

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found: Errors = {};
    if (!helpful) found[radio] = t('form.required');
    if (comment.length > 250) found[text] = t('form.maxLength', { max: 250 });
    submit(found, () => 'success');
  };

  if (status === 'success') return <Result tone="success">{t('form.feedback.success')}</Result>;
  return (
    <form noValidate onSubmit={onSubmit}>
      {errors.length > 0 && <ErrorSummary errors={errors} />}
      <fieldset
        className={`sn-field ${byField[radio] ? 'has-error' : ''}`}
        aria-describedby={byField[radio] ? `${radio}-error` : undefined}
      >
        <legend className="sn-visually-hidden">{t('form.feedback.question')}</legend>
        <div className="sn-radios">
          {['yes', 'no'].map((value) => (
            <label key={value} htmlFor={`sn-helpful-${value}`}>
              <input
                id={`sn-helpful-${value}`}
                type="radio"
                name="sn-helpful"
                value={value}
                checked={helpful === value}
                onChange={() => setHelpful(value)}
              />
              {t(`form.${value}`)}
            </label>
          ))}
        </div>
        {byField[radio] && (
          <p className="sn-field__error" id={`${radio}-error`}>
            {byField[radio]}
          </p>
        )}
      </fieldset>
      <FieldRow
        id={text}
        label={t('form.feedback.comment')}
        hint={t('form.feedback.commentHint')}
        error={byField[text]}
      >
        <textarea
          id={text}
          rows={4}
          value={comment}
          aria-invalid={!!byField[text]}
          aria-describedby={describedBy(text, true, byField[text])}
          onChange={(e) => setComment(e.target.value)}
        />
      </FieldRow>
      <SubmitRow status={status} label={t('form.feedback.submit')} />
    </form>
  );
};

/**
 * Native Sitecore form. When the datasource has a SuccessLink, a successful submission opens that page
 * (used as the page-view goal of Test 2).
 */
const NativeForm = (props: SitecoreNationFormProps & { formId: string }): JSX.Element => {
  const { url, locale } = useRoute();
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const success = linkTarget({ jsonValue: props.fields?.SuccessLink });
  const target = success && url(success);

  useEffect(() => {
    const element = box.current;
    if (!element || !target) return;
    const onEngage = (event: Event) => {
      if ((event as CustomEvent<{ name?: string }>).detail?.name !== 'SUBMITTED') return;
      try {
        // Only a marker, so My Transport can show the application; no form data is kept
        window.sessionStorage.setItem(DEMO_APPLICATION_KEY, '1');
      } catch {
        // Storage can be blocked: the demo works without it
      }
      // Leave time for the submission event to be sent before the page changes
      setTimeout(() => window.location.assign(target), 800);
    };
    element.addEventListener('form:engage', onEngage);
    return () => element.removeEventListener('form:engage', onEngage);
  }, [target]);

  // The hosted form adds fixed English helper text for screen readers; keep only the authored labels
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const tidy = () => {
      element
        .querySelectorAll('button[aria-label="Submits the form"]')
        .forEach((button) => button.removeAttribute('aria-label'));
      element.querySelectorAll('.global-input-label .a11y-visible').forEach((text) => {
        if (/Max \d+ characters/.test(text.textContent ?? '')) text.remove();
      });
      const live = element.querySelector('#errors-live-region');
      const walker = live && document.createTreeWalker(live, NodeFilter.SHOW_TEXT);
      while (walker?.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeValue?.includes('The following errors occured:'))
          node.nodeValue = node.nodeValue.replace(
            'The following errors occured:',
            t('form.errorSummary')
          );
      }
    };
    const observer = new MutationObserver(tidy);
    observer.observe(element, { childList: true, subtree: true });
    tidy();
    return () => observer.disconnect();
  }, [t]);

  return (
    <div ref={box}>
      <ContentSdkForm
        key={`${props.formId}-${locale}`}
        rendering={props.rendering}
        params={{ ...props.params, FormId: props.formId, styles: 'sn-native-form' }}
      />
    </div>
  );
};

/** C13: operator (native Sitecore form), violation lookup (mock) or page feedback (mock) */
export const Default = (props: SitecoreNationFormProps): JSX.Element => {
  const { styles, RenderingIdentifier } = props.params;
  const t = useT();
  const editing = useEditing();
  const [open, setOpen] = useState(false);
  const key = props.fields?.Key?.value;
  const formId = props.fields?.FormId?.value?.trim();

  if (!key) return <SnEmptyHint name="SitecoreNation Form" />;

  if (key === 'feedback') {
    const expanded = open || editing;
    return (
      <section
        className={`component sitecorenation sn-feedback ${styles ?? ''}`}
        id={RenderingIdentifier || 'feedback'}
      >
        <div className="sn-container">
          <h2>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="sn-feedback-form"
              onClick={() => setOpen(!open)}
            >
              {t('form.feedback.question')}
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                <path
                  d="m5 7.5 5 5 5-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </h2>
          <div id="sn-feedback-form" hidden={!expanded}>
            <FeedbackForm />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`component sitecorenation sn-row sn-form ${styles ?? ''}`} id="form">
      <div className="sn-container">
        <h2>{t(`form.${key}.title`)}</h2>
        <div className="sn-form__box">
          {key === 'lookup' && <LookupForm />}
          {key === 'operator' &&
            (formId ? (
              <NativeForm {...props} formId={formId} />
            ) : (
              <SnEmptyHint name="SitecoreNation Form: FormId" />
            ))}
        </div>
      </div>
    </section>
  );
};
