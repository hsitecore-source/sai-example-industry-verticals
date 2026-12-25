import { JSX } from 'react';
import { Field, LinkField, Link as ContentSdkLink } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaEmptyHint,
  hasLink,
  mazdaChecked,
  useMazdaEditing,
} from '../non-sitecore/mazdaShared';

interface Fields {
  Link: LinkField;
  Muted: Field<boolean | string>;
}

export type MazdaButtonBandProps = ComponentProps & {
  fields: Fields;
};

/** A single centred call to action on a white or light grey band */
export const Default = (props: MazdaButtonBandProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useMazdaEditing();

  if (!fields) return <MazdaEmptyHint name="Mazda Button Band" id={id} className={styles} />;

  const muted = mazdaChecked(fields.Muted);

  return (
    <section
      className={`component mazda mazda-button-band ${muted ? 'mazda-button-band--muted' : ''} ${styles ?? ''}`}
      id={id}
    >
      {(hasLink(fields.Link) || editing) && (
        <ContentSdkLink field={fields.Link} className="mazda-btn mazda-btn--dark" />
      )}
    </section>
  );
};
