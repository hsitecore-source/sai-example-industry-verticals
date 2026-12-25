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
  MazdaChild,
  MazdaEmptyHint,
  MazdaGql,
  MazdaQueryFields,
  hasText,
  mazdaChecked,
  mazdaChildren,
  useMazdaEditing,
  mazdaLink,
} from '../non-sitecore/mazdaShared';

type Vehicle = MazdaChild<{
  title: MazdaGql<Field<string>>;
  copy: MazdaGql<Field<string>>;
  image: MazdaGql<ImageField>;
  link: MazdaGql<LinkField>;
}>;

type TilesDatasource = {
  muted: MazdaGql<Field<boolean>>;
  children?: { results: Vehicle[] };
};

export type MazdaVehicleTilesProps = ComponentProps & {
  fields: MazdaQueryFields<TilesDatasource>;
};

/** A row of vehicle tiles (image + uppercase name), one per Mazda Vehicle child item */
export const Default = (props: MazdaVehicleTilesProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();

  if (!ds) return <MazdaEmptyHint name="Mazda Vehicle Tiles" id={id} className={styles} />;

  const vehicles = mazdaChildren<Vehicle>(ds.children);

  return (
    <section
      className={`component mazda mazda-tiles ${mazdaChecked(ds.muted?.jsonValue) ? 'mazda-band--light' : ''} ${styles ?? ''}`}
      id={id}
    >
      <div className="mazda-tiles__grid">
        {vehicles.map((v) => (
          <article key={v.id} className="mazda-tile">
            <ContentSdkLink field={mazdaLink(v.link)} className="mazda-tile__link" editable={false}>
              <span className="mazda-tile__media">
                <ContentSdkImage field={v.image?.jsonValue} className="mazda-tile__image" />
              </span>
              <span className="mazda-tile__content">
                <ContentSdkText tag="h2" className="mazda-tile__title" field={v.title?.jsonValue} />
                {(hasText(v.copy?.jsonValue) || editing) && (
                  <ContentSdkText tag="p" className="mazda-tile__copy" field={v.copy?.jsonValue} />
                )}
              </span>
            </ContentSdkLink>
          </article>
        ))}
      </div>
    </section>
  );
};
