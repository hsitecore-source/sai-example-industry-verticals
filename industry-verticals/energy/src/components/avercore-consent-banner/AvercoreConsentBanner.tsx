import { JSX, useEffect, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import { consentRequired, readConsent, storeConsent } from 'lib/consent';
import { Hint, useEditing, useT } from '../non-sitecore/avercoreShared';

/** Shown on hosts that need consent (NEXT_PUBLIC_REQUIRE_CONSENT). Personalisation starts after Accept. */
export const Default = (props: ComponentProps): JSX.Element | null => {
  const t = useT();
  const editing = useEditing();
  const [visible, setVisible] = useState(false);
  useEffect(() => setVisible(consentRequired && !readConsent()), []);
  if (editing) return <Hint name="Avercore Consent Banner" />;
  if (!visible) return null;
  const choose = (choice: 'accept' | 'decline') => {
    storeConsent(choice);
    setVisible(false);
    if (choice === 'accept') window.location.reload();
  };
  return (
    <section
      className={`component avercore av-consent ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
      aria-label={t('consentTitle')}
    >
      <p>
        <strong>{t('consentTitle')}</strong> {t('consentText')}
      </p>
      <button type="button" className="av-button" onClick={() => choose('accept')}>
        {t('acceptCookies')}
      </button>
      <button type="button" className="av-button av-ghost" onClick={() => choose('decline')}>
        {t('declineCookies')}
      </button>
    </section>
  );
};
