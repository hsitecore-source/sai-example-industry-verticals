import { JSX } from 'react';
import { Field, LinkField, Link as ContentSdkLink } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  AstonMartinEmptyHint,
  hasLink,
  astonMartinChecked,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

interface Fields {
  Link: LinkField;
  Muted: Field<boolean | string>;
}

export type AstonMartinButtonBandProps = ComponentProps & {
  fields: Fields;
};

/** A single centred call to action on a white or light grey band */
export const Default = (props: AstonMartinButtonBandProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const editing = useAstonMartinEditing();

  if (!fields)
    return <AstonMartinEmptyHint name="Aston Martin Button Band" id={id} className={styles} />;

  const muted = astonMartinChecked(fields.Muted);

  return (
    <section
      className={`component aston-martin am-button-band ${muted ? 'am-button-band--muted' : ''} ${styles ?? ''}`}
      id={id}
    >
      {(hasLink(fields.Link) || editing) && (
        <ContentSdkLink field={fields.Link} className="am-btn am-btn--dark" />
      )}
    </section>
  );
};
