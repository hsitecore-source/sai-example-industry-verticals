import { JSX, useCallback, useEffect, useState } from 'react';
import {
  Field,
  ImageField,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  AstonMartinChild,
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinQueryFields,
  astonMartinChildren,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

type GalleryImage = AstonMartinChild<{
  image: AstonMartinGql<ImageField>;
  caption: AstonMartinGql<Field<string>>;
}>;

type GalleryDatasource = {
  title: AstonMartinGql<Field<string>>;
  tabLabel: AstonMartinGql<Field<string>>;
  children?: { results: GalleryImage[] };
};

export type AstonMartinGalleryProps = ComponentProps & {
  fields: AstonMartinQueryFields<GalleryDatasource>;
};

/** Exterior colours gallery: tab header, 2-up image grid, lightbox with previous / next */
export const Default = (props: AstonMartinGalleryProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();
  const [index, setIndex] = useState<number | null>(null);
  const images = astonMartinChildren<GalleryImage>(ds?.children);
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

  if (!ds) return <AstonMartinEmptyHint name="Aston Martin Gallery" id={id} className={styles} />;

  const current = index !== null ? images[index] : null;

  return (
    <section className={`component aston-martin am-gallery ${styles ?? ''}`} id={id}>
      <header className="am-gallery__header">
        <ContentSdkText tag="h1" className="am-gallery__title" field={ds.title?.jsonValue} />
      </header>
      <div className="am-gallery__tabs">
        <ContentSdkText
          tag="span"
          className="am-gallery__tab is-active"
          field={ds.tabLabel?.jsonValue}
        />
      </div>
      <div className="am-gallery__grid">
        {images.map((img, i) => (
          <button
            type="button"
            key={img.id}
            className="am-gallery__item"
            onClick={() => !editing && setIndex(i)}
            aria-label={img.caption?.jsonValue?.value || `Image ${i + 1}`}
          >
            <ContentSdkImage field={img.image?.jsonValue} className="am-gallery__image" />
          </button>
        ))}
      </div>

      {current && (
        <div className="am-lightbox" role="dialog" aria-modal="true">
          <button
            type="button"
            className="am-lightbox__close"
            aria-label="Close"
            onClick={() => setIndex(null)}
          />
          <button
            type="button"
            className="am-lightbox__nav am-lightbox__nav--prev"
            aria-label="Previous"
            onClick={() => step(-1)}
          />
          <figure className="am-lightbox__figure">
            <ContentSdkImage
              field={current.image?.jsonValue}
              className="am-lightbox__image"
              editable={false}
            />
            <figcaption>{current.caption?.jsonValue?.value}</figcaption>
          </figure>
          <button
            type="button"
            className="am-lightbox__nav am-lightbox__nav--next"
            aria-label="Next"
            onClick={() => step(1)}
          />
        </div>
      )}
    </section>
  );
};
