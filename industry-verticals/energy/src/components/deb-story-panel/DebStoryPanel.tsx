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

export const Default = (props: DebStoryPanelProps): JSX.Element => {
  const { fields, params } = props;
  const editing = useEditing();
  if (!fields?.Headline) return <Hint name="DEB Story Panel" />;
  const copy = (
    <div>
      <ContentSdkText tag="h2" field={fields.Headline} />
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
    </div>
  );
  return (
    <Section params={params} tone={fields.Tone?.value?.trim()}>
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
