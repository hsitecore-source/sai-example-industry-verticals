import { JSX } from 'react';
import { Field } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { astonMartinChecked, useAstonMartinEditing } from '../non-sitecore/astonMartinShared';

interface Fields {
  Muted: Field<boolean>;
}

export type AstonMartinSpacerProps = ComponentProps & {
  fields: Fields;
};

/** 80px colour band between sections: light grey (#F5F5F5) or, with Muted, #E7E7E7 */
export const Default = (props: AstonMartinSpacerProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const editing = useAstonMartinEditing();
  const muted = astonMartinChecked(props.fields?.Muted);

  return (
    <div
      className={`component aston-martin am-spacer ${muted ? 'am-spacer--muted' : ''} ${styles ?? ''}`}
      id={id}
      aria-hidden={!editing}
    >
      {editing && (
        <span className="am-spacer__hint">Aston Martin Spacer{muted ? ' (muted)' : ''}</span>
      )}
    </div>
  );
};
