import { JSX, useEffect, useState } from 'react';
import { Field, RichText as ContentSdkRichText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DEMO_APPLICATION_KEY,
  formatDate,
  plain,
  SnAnchor,
  SnArrow,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnTarget,
  SnValue,
  useEditing,
  useRoute,
  useT,
} from '../non-sitecore/sitecorenationShared';

type AccountItem = {
  id: string;
  kind: SnValue;
  reference: SnValue;
  title: SnField;
  body: SnField<Field<string>>;
  status: SnField;
  date: SnValue;
  progress: SnValue;
  needsAction: SnValue;
  service: SnTarget<{ key: SnValue }>;
};

export type SitecoreNationMyTransportProps = ComponentProps & {
  /** Datasource: a sample Account with its permits, applications and alerts as children */
  fields: SnDatasource<{
    name: SnField;
    notice: SnField;
    children?: { results?: AccountItem[] };
  }>;
};

const STAGES = ['received', 'review', 'decision'];

const Reference = ({ item }: { item: AccountItem }): JSX.Element | null =>
  item.reference?.value ? (
    <p className="sn-meta">
      <bdi dir="ltr">{item.reference.value}</bdi>
    </p>
  ) : null;

const Permit = ({ item }: { item: AccountItem }): JSX.Element => {
  const t = useT();
  const { isArabic } = useRoute();
  const action = item.needsAction?.value === '1';
  const service = item.service?.targetItem?.key?.value;
  return (
    <li className={`sn-permit ${action ? 'needs-action' : ''}`}>
      <div>
        <h3>{plain(item.title)}</h3>
        <Reference item={item} />
      </div>
      <p className="sn-permit__status">
        {plain(item.status)} <time>{formatDate(item.date?.value, isArabic)}</time>
      </p>
      {service && (
        <SnAnchor
          href={`/services/${service}`}
          className={`sn-button ${action ? '' : 'sn-button--secondary'}`}
          aria-label={`${t(action ? 'cta.renew' : 'cta.viewService')}: ${plain(item.title)}`}
        >
          {t(action ? 'cta.renew' : 'cta.viewService')}
        </SnAnchor>
      )}
    </li>
  );
};

const Application = ({ item, isNew }: { item: AccountItem; isNew: boolean }): JSX.Element => {
  const t = useT();
  const stage = Math.min(Math.max(Number(item.progress?.value) || 1, 1), STAGES.length);
  return (
    <li className={`sn-application ${isNew ? 'is-new' : ''}`}>
      <div className="sn-application__head">
        <div>
          <h3>{plain(item.title)}</h3>
          <Reference item={item} />
        </div>
        <p className="sn-tag">{isNew ? t('account.new') : plain(item.status)}</p>
      </div>
      <ol className="sn-stages">
        {STAGES.map((key, index) => (
          <li
            key={key}
            className={index + 1 < stage ? 'is-done' : index + 1 === stage ? 'is-current' : ''}
            aria-current={index + 1 === stage ? 'step' : undefined}
          >
            {t(`account.stage.${key}`)}
          </li>
        ))}
      </ol>
    </li>
  );
};

/** C20: a sample citizen's permits, applications and alerts. There is no sign-in and nothing personal. */
export const Default = (props: SitecoreNationMyTransportProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const editing = useEditing();
  const account = props.fields?.data?.datasource;
  const [submitted, setSubmitted] = useState(false);

  // Set by the operator licence form; lives in this browser tab only
  useEffect(() => {
    try {
      setSubmitted(!!window.sessionStorage.getItem(DEMO_APPLICATION_KEY));
    } catch {
      // Storage can be blocked: the sample account simply stays as authored
    }
  }, []);

  if (!account) return <SnEmptyHint name="SitecoreNation My Transport" />;
  const items = account.children?.results || [];
  const ofKind = (kind: string) => items.filter((item) => item.kind?.value === kind);
  const permits = ofKind('permit');
  const applications = [
    ...(submitted || editing ? ofKind('submitted') : []),
    ...ofKind('application'),
  ];
  const alerts = ofKind('alert');

  return (
    <section className={`component sitecorenation sn-account ${styles ?? ''}`} id={id}>
      <div className="sn-account__band">
        <div className="sn-container">
          <span className="sn-account__avatar" aria-hidden="true">
            {plain(account.name).charAt(0)}
          </span>
          <div>
            <h1>{t('account.greeting', { name: plain(account.name) })}</h1>
            <p>
              <span className="sn-tag">{t('account.sample')}</span> {plain(account.notice)}
            </p>
          </div>
        </div>
      </div>
      <div className="sn-container sn-account__layout">
        <div>
          {applications.length > 0 && (
            <>
              <h2 id="applications">{t('account.applications')}</h2>
              <ul className="sn-account__list">
                {applications.map((item) => (
                  <Application key={item.id} item={item} isNew={item.kind?.value === 'submitted'} />
                ))}
              </ul>
            </>
          )}
          {permits.length > 0 && (
            <>
              <h2>{t('account.permits')}</h2>
              <ul className="sn-account__list">
                {permits.map((item) => (
                  <Permit key={item.id} item={item} />
                ))}
              </ul>
            </>
          )}
        </div>
        <aside>
          {alerts.length > 0 && (
            <>
              <h2>{t('account.alerts')}</h2>
              <ul className="sn-account__list">
                {alerts.map((item) => (
                  <li key={item.id} className="sn-alert">
                    <h3>{plain(item.title)}</h3>
                    <ContentSdkRichText field={item.body?.jsonValue} editable={false} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <SnAnchor href="/services" className="sn-more">
            {t('account.allServices')}
            <SnArrow />
          </SnAnchor>
        </aside>
      </div>
    </section>
  );
};
