import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  AstonMartinChild,
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinQueryFields,
  hasText,
  astonMartinChecked,
  astonMartinChildren,
  useAstonMartinEditing,
  astonMartinLink,
} from '../non-sitecore/astonMartinShared';

type Vehicle = AstonMartinChild<{
  title: AstonMartinGql<Field<string>>;
  copy: AstonMartinGql<Field<string>>;
  image: AstonMartinGql<ImageField>;
  link: AstonMartinGql<LinkField>;
}>;

type TilesDatasource = {
  muted: AstonMartinGql<Field<boolean>>;
  children?: { results: Vehicle[] };
};

export type AstonMartinVehicleTilesProps = ComponentProps & {
  fields: AstonMartinQueryFields<TilesDatasource>;
};

/** A row of vehicle tiles (image + uppercase name), one per Aston Martin Vehicle child item */
export const Default = (props: AstonMartinVehicleTilesProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();

  if (!ds)
    return <AstonMartinEmptyHint name="Aston Martin Vehicle Tiles" id={id} className={styles} />;

  const vehicles = astonMartinChildren<Vehicle>(ds.children);

  return (
    <section
      className={`component aston-martin am-tiles ${astonMartinChecked(ds.muted?.jsonValue) ? 'am-band--light' : ''} ${styles ?? ''}`}
      id={id}
    >
      <div className="am-tiles__grid">
        {vehicles.map((v) => (
          <article key={v.id} className="am-tile">
            <ContentSdkLink
              field={astonMartinLink(v.link)}
              className="am-tile__link"
              editable={false}
            >
              <span className="am-tile__media">
                <ContentSdkImage field={v.image?.jsonValue} className="am-tile__image" />
              </span>
              <span className="am-tile__content">
                <ContentSdkText tag="h2" className="am-tile__title" field={v.title?.jsonValue} />
                {(hasText(v.copy?.jsonValue) || editing) && (
                  <ContentSdkText tag="p" className="am-tile__copy" field={v.copy?.jsonValue} />
                )}
              </span>
            </ContentSdkLink>
          </article>
        ))}
      </div>
    </section>
  );
};
