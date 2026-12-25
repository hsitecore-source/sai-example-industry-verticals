import { JSX } from 'react';
import { Field } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { mazdaChecked, useMazdaEditing } from '../non-sitecore/mazdaShared';

interface Fields {
  Muted: Field<boolean>;
}

export type MazdaSpacerProps = ComponentProps & {
  fields: Fields;
};

/** 80px colour band between sections: light grey (#F5F5F5) or, with Muted, #E7E7E7 */
export const Default = (props: MazdaSpacerProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const editing = useMazdaEditing();
  const muted = mazdaChecked(props.fields?.Muted);

  return (
    <div
      className={`component mazda mazda-spacer ${muted ? 'mazda-spacer--muted' : ''} ${styles ?? ''}`}
      id={id}
      aria-hidden={!editing}
    >
      {editing && <span className="mazda-spacer__hint">Mazda Spacer{muted ? ' (muted)' : ''}</span>}
    </div>
  );
};
