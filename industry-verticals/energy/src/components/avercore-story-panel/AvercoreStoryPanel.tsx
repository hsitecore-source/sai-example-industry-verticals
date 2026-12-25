import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  FieldLink,
  Hint,
  Ltr,
  Picture,
  useCatalog,
  usePageModel,
  useT,
} from '../non-sitecore/avercoreShared';

export type AvercoreStoryPanelProps = ComponentProps & {
  fields?: {
    Title?: Field<string>;
    Text?: Field<string>;
    Image?: ImageField;
    Link?: LinkField;
    ImageLeft?: Field<boolean>;
    Dark?: Field<boolean>;
    Anchor?: Field<string>;
  };
};

/** Picture and text side by side. On a model page without a datasource it tells that car's story. */
export const Default = (props: AvercoreStoryPanelProps): JSX.Element => {
  const { fields, params } = props;
  const model = usePageModel();
  const { features } = useCatalog();
  const t = useT();
  if (!fields?.Title && !model) return <Hint name="Avercore Story Panel" />;
  const own = !!fields?.Title;
  const picture = own ? fields?.Image : model?.images.interior || model?.images.rear;
  return (
    <section
      className={`component avercore av-story ${fields?.Dark?.value ? 'av-stage' : ''} ${fields?.ImageLeft?.value ? 'is-left' : ''} ${picture?.value?.src ? '' : 'is-text'} ${params.styles ?? ''}`}
      id={params.RenderingIdentifier || fields?.Anchor?.value || undefined}
    >
      <div className="av-container">
        <div>
          {own ? (
            <>
              <ContentSdkText tag="h2" field={fields?.Title} />
              <ContentSdkText tag="p" field={fields?.Text} />
              <FieldLink field={fields?.Link} />
            </>
          ) : (
            <>
              <h2>
                {t('inside')} <Ltr>{model?.name}</Ltr>
              </h2>
              {features
                .filter((item) => ['AverView', 'AverConnect'].includes(item.key))
                .map((item) => (
                  <p key={item.key}>
                    <strong>
                      <Ltr>{item.key}</Ltr>
                    </strong>
                    <br />
                    {item.description}
                  </p>
                ))}
            </>
          )}
        </div>
        <Picture field={picture} sizes="(min-width: 900px) 55vw, 100vw" />
      </div>
    </section>
  );
};
