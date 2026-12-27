import { JSX, useEffect, useRef } from 'react';
import {
  Field,
  Form as ContentSdkForm,
  LinkField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Hint, linkTarget, Section, useEditing, useRoute, useT } from '../non-sitecore/debShared';

export type DebApplicationFormProps = ComponentProps & {
  fields?: {
    Title?: Field<string>;
    Text?: Field<string>;
    /** One native Sitecore form per language */
    FormId?: Field<string>;
    /** Page shown after sending. It is also the signal that an application was finished. */
    SuccessLink?: LinkField;
    Kind?: Field<string>;
  };
};

export const Default = (props: DebApplicationFormProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const editing = useEditing();
  const { url, locale } = useRoute();
  const box = useRef<HTMLDivElement>(null);
  const formId = fields?.FormId?.value?.trim();
  const success = linkTarget(fields?.SuccessLink);
  const target = success && url(success);

  useEffect(() => {
    const element = box.current;
    if (!element || !target) return;
    const onEngage = (event: Event) => {
      if ((event as CustomEvent<{ name?: string }>).detail?.name !== 'SUBMITTED') return;
      setTimeout(() => window.location.assign(target), 800);
    };
    element.addEventListener('form:engage', onEngage);
    return () => element.removeEventListener('form:engage', onEngage);
  }, [target]);

  if (!fields?.Title) return <Hint name="DEB Application Form" />;
  return (
    <Section params={params} tone="lilac">
      <div className="deb-pair" style={{ alignItems: 'start' }}>
        <div className="deb-form__intro">
          <ContentSdkText tag="h1" field={fields.Title} />
          <ContentSdkText tag="p" className="deb-intro" field={fields.Text} />
          <p className="deb-intro">{t('formNever')}</p>
        </div>
        <div className="deb-panel deb-form" ref={box} data-kind={fields.Kind?.value}>
          <p>
            <span className="deb-tag deb-form__notice">{t('formNotice')}</span>
          </p>
          {formId ? (
            <ContentSdkForm
              key={`${formId}-${locale}`}
              rendering={props.rendering}
              params={{ ...params, FormId: formId, styles: 'deb-native-form' }}
            />
          ) : (
            editing && <Hint name="DEB Application Form: FormId" />
          )}
        </div>
      </div>
    </Section>
  );
};
