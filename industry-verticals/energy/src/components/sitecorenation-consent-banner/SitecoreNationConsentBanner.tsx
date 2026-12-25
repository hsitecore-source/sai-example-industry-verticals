import { JSX, useEffect, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import { readConsent, storeConsent } from 'lib/consent';
import { SnEmptyHint, useEditing, useT } from '../non-sitecore/sitecorenationShared';

/** C16: tracking and personalisation start only after Accept (see lib/consent, Bootstrap and proxy) */
export const Default = (props: ComponentProps): JSX.Element | null => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const editing = useEditing();
  const [visible, setVisible] = useState(false);

  useEffect(() => setVisible(!readConsent()), []);

  if (editing) return <SnEmptyHint name="SitecoreNation Consent Banner" />;
  if (!visible) return null;

  const choose = (choice: 'accept' | 'decline') => {
    storeConsent(choice);
    setVisible(false);
    // The proxy picks the personalised content, so the page is requested again with the choice
    if (choice === 'accept') window.location.reload();
  };

  return (
    <section
      className={`component sitecorenation sn-consent ${styles ?? ''}`}
      id={id}
      aria-labelledby="sn-consent-title"
    >
      <div className="sn-container">
        <div>
          <h2 id="sn-consent-title">{t('consent.title')}</h2>
          <p>{t('consent.text')}</p>
        </div>
        <div className="sn-consent__actions">
          <button type="button" className="sn-button" onClick={() => choose('accept')}>
            {t('consent.accept')}
          </button>
          <button
            type="button"
            className="sn-button sn-button--secondary"
            onClick={() => choose('decline')}
          >
            {t('consent.decline')}
          </button>
        </div>
      </div>
    </section>
  );
};
