import { JSX, useCallback, useEffect, useState } from 'react';
import {
  Field,
  ImageField,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaChild,
  MazdaEmptyHint,
  MazdaGql,
  MazdaQueryFields,
  mazdaChildren,
  useMazdaEditing,
} from '../non-sitecore/mazdaShared';

type GalleryImage = MazdaChild<{
  image: MazdaGql<ImageField>;
  caption: MazdaGql<Field<string>>;
}>;

type GalleryDatasource = {
  title: MazdaGql<Field<string>>;
  tabLabel: MazdaGql<Field<string>>;
  children?: { results: GalleryImage[] };
};

export type MazdaGalleryProps = ComponentProps & {
  fields: MazdaQueryFields<GalleryDatasource>;
};

/** Exterior colours gallery: tab header, 2-up image grid, lightbox with previous / next */
export const Default = (props: MazdaGalleryProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();
  const [index, setIndex] = useState<number | null>(null);
  const images = mazdaChildren<GalleryImage>(ds?.children);
  const count = images.length;

  const step = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + count) % count)),
    [count]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, step]);

  if (!ds) return <MazdaEmptyHint name="Mazda Gallery" id={id} className={styles} />;

  const current = index !== null ? images[index] : null;

  return (
    <section className={`component mazda mazda-gallery ${styles ?? ''}`} id={id}>
      <header className="mazda-gallery__header">
        <ContentSdkText tag="h1" className="mazda-gallery__title" field={ds.title?.jsonValue} />
      </header>
      <div className="mazda-gallery__tabs">
        <ContentSdkText
          tag="span"
          className="mazda-gallery__tab is-active"
          field={ds.tabLabel?.jsonValue}
        />
      </div>
      <div className="mazda-gallery__grid">
        {images.map((img, i) => (
          <button
            type="button"
            key={img.id}
            className="mazda-gallery__item"
            onClick={() => !editing && setIndex(i)}
            aria-label={img.caption?.jsonValue?.value || `Image ${i + 1}`}
          >
            <ContentSdkImage field={img.image?.jsonValue} className="mazda-gallery__image" />
          </button>
        ))}
      </div>

      {current && (
        <div className="mazda-lightbox" role="dialog" aria-modal="true">
          <button
            type="button"
            className="mazda-lightbox__close"
            aria-label="Close"
            onClick={() => setIndex(null)}
          />
          <button
            type="button"
            className="mazda-lightbox__nav mazda-lightbox__nav--prev"
            aria-label="Previous"
            onClick={() => step(-1)}
          />
          <figure className="mazda-lightbox__figure">
            <ContentSdkImage
              field={current.image?.jsonValue}
              className="mazda-lightbox__image"
              editable={false}
            />
            <figcaption>{current.caption?.jsonValue?.value}</figcaption>
          </figure>
          <button
            type="button"
            className="mazda-lightbox__nav mazda-lightbox__nav--next"
            aria-label="Next"
            onClick={() => step(1)}
          />
        </div>
      )}
    </section>
  );
};
