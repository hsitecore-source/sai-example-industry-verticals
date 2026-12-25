import { JSX, useEffect, useRef, useState } from 'react';
import {
  Field,
  Form as ContentSdkForm,
  LinkField,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  allTrims,
  Hint,
  linkTarget,
  Ltr,
  Money,
  Picture,
  useCatalog,
  useEditing,
  useMarket,
  useRoute,
  useT,
} from '../non-sitecore/avercoreShared';

export type AvercoreTestDriveProps = ComponentProps & {
  fields?: {
    Title?: Field<string>;
    Text?: Field<string>;
    /** One native Sitecore form per language */
    FormId?: Field<string>;
    SuccessLink?: LinkField;
  };
};

export const Default = (props: AvercoreTestDriveProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const editing = useEditing();
  const market = useMarket();
  const { models, showrooms } = useCatalog();
  const { url, locale } = useRoute();
  const [query, setQuery] = useState({ car: '', showroom: '' });
  const box = useRef<HTMLDivElement>(null);
  const formId = fields?.FormId?.value?.trim();
  const success = linkTarget(fields?.SuccessLink);
  const target = success && url(success);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setQuery({ car: search.get('car') || '', showroom: search.get('showroom') || '' });
  }, []);

  // A sent form opens the Thank you page, which is the goal of both tests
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

  if (!fields?.Title) return <Hint name="Avercore Test Drive" />;
  const trim = allTrims(models).find((item) => item.key === query.car);
  const showroom = showrooms.find((item) => item.key === query.showroom);
  return (
    <section
      className={`component avercore av-drive ${params.styles ?? ''}`}
      id={params.RenderingIdentifier}
    >
      <div className="av-container">
        <div>
          <ContentSdkText tag="h1" field={fields.Title} />
          <ContentSdkText tag="p" field={fields.Text} />
          {trim && (
            <div className="av-card">
              <Picture field={trim.model.images.side} alt={trim.model.name} sizes="420px" />
              <p className="av-label">{t('yourCar')}</p>
              <h2>
                <Ltr>{trim.model.name}</Ltr> {trim.name}
              </h2>
              <p>
                <Money value={trim.price[market.key]} />
              </p>
            </div>
          )}
          {showroom && (
            <p>
              <strong>{showroom.name}</strong>
              <br />
              {showroom.address}
            </p>
          )}
        </div>
        <div className="av-drive__form" ref={box}>
          <p className="av-notice">{t('demoFormNote')}</p>
          {formId ? (
            <ContentSdkForm
              key={`${formId}-${locale}`}
              rendering={props.rendering}
              params={{ ...params, FormId: formId, styles: 'av-native-form' }}
            />
          ) : (
            editing && <Hint name="Avercore Test Drive: FormId" />
          )}
        </div>
      </div>
    </section>
  );
};
