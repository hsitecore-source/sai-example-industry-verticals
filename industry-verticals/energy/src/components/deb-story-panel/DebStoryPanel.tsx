import { JSX } from 'react';
import { Field, ImageField, LinkField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { Actions, Hint, Picture, Section, useEditing } from '../non-sitecore/debShared';

export type DebStoryPanelProps = ComponentProps & {
  fields?: {
    Headline?: Field<string>;
    Text?: Field<string>;
    Image?: ImageField;
    Link?: LinkField;
    Tone?: Field<string>;
    ImageLast?: Field<boolean>;
  };
};

type Layout = 'default' | 'overlay' | 'statement';

const StoryPanel = ({
  fields,
  params,
  layout,
}: DebStoryPanelProps & { layout: Layout }): JSX.Element => {
  const editing = useEditing();
  if (!fields?.Headline) return <Hint name="DEB Story Panel" />;
  const tone = fields.Tone?.value?.trim();
  const headline = <ContentSdkText tag="h2" field={fields.Headline} />;
  const body = (
    <>
      <div className="deb-text">
        {editing ? (
          <ContentSdkText tag="p" field={fields.Text} />
        ) : (
          (fields.Text?.value || '')
            .split(/\r?\n\s*\r?\n/)
            .map((paragraph, index) => <p key={index}>{paragraph}</p>)
        )}
      </div>
      <Actions primary={fields.Link} />
    </>
  );
  const copy = (
    <div>
      {headline}
      {body}
    </div>
  );
  if (layout === 'statement')
    return (
      <Section params={params} tone={tone}>
        <div className="deb-statement">
          {headline}
          <div>{body}</div>
        </div>
      </Section>
    );
  if (layout === 'overlay' && fields.Image?.value?.src)
    return (
      <Section params={params} tone={tone}>
        <div className={`deb-overlay ${fields.ImageLast?.value ? 'is-text-first' : ''}`}>
          <Picture field={fields.Image} className="deb-photo" />
          <div className={`deb-overlay__box ${tone === 'blue' ? '' : 'is-blue'}`}>{copy}</div>
        </div>
      </Section>
    );
  return (
    <Section params={params} tone={tone}>
      {layout === 'overlay' && editing && (
        <p className="deb-hint">Overlay needs a photo. Add one in the Image field.</p>
      )}
      {fields.Image?.value?.src ? (
        <div className="deb-pair">
          {fields.ImageLast?.value && copy}
          <Picture field={fields.Image} className="deb-photo" />
          {!fields.ImageLast?.value && copy}
        </div>
      ) : (
        copy
      )}
    </Section>
  );
};

export const Default = (props: DebStoryPanelProps): JSX.Element => (
  <StoryPanel {...props} layout="default" />
);
/** Large photo with the text in a box over its corner. Without a photo it looks like Default. */
export const Overlay = (props: DebStoryPanelProps): JSX.Element => (
  <StoryPanel {...props} layout="overlay" />
);
/** Large headline beside the text, never a photo */
export const Statement = (props: DebStoryPanelProps): JSX.Element => (
  <StoryPanel {...props} layout="statement" />
);
