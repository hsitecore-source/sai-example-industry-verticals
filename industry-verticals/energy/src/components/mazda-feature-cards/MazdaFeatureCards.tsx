import { JSX, useEffect, useState } from 'react';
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
  hasText,
  mazdaChildren,
  useMazdaEditing,
} from '../non-sitecore/mazdaShared';

type FeatureCard = MazdaChild<{
  image: MazdaGql<ImageField>;
  title: MazdaGql<Field<string>>;
  teaser: MazdaGql<Field<string>>;
  modalTitle: MazdaGql<Field<string>>;
  modalCopy: MazdaGql<Field<string>>;
}>;

type FeatureCardsDatasource = {
  title: MazdaGql<Field<string>>;
  children?: { results: FeatureCard[] };
};

export type MazdaFeatureCardsProps = ComponentProps & {
  fields: MazdaQueryFields<FeatureCardsDatasource>;
};

/** Three-up image cards (image, title, teaser); a card opens a 50/50 lightbox with the full text */
export const Default = (props: MazdaFeatureCardsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();
  const [open, setOpen] = useState<number | null>(null);
  const cards = mazdaChildren<FeatureCard>(ds?.children);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!ds) return <MazdaEmptyHint name="Mazda Feature Cards" id={id} className={styles} />;

  const current = open !== null ? cards[open] : null;

  return (
    <section className={`component mazda mazda-feature-cards ${styles ?? ''}`} id={id}>
      {(hasText(ds.title?.jsonValue) || editing) && (
        <ContentSdkText
          tag="h1"
          className="mazda-feature-cards__title"
          field={ds.title?.jsonValue}
        />
      )}
      <div className="mazda-feature-cards__grid">
        {cards.map((card, i) => (
          <article key={card.id} className="mazda-feature-card">
            <button
              type="button"
              className="mazda-feature-card__trigger"
              onClick={() => !editing && setOpen(i)}
              aria-haspopup="dialog"
              aria-label={card.modalTitle?.jsonValue?.value || card.title?.jsonValue?.value || ''}
            >
              <div className="mazda-feature-card__media">
                <ContentSdkImage
                  field={card.image?.jsonValue}
                  className="mazda-feature-card__image"
                />
              </div>
            </button>
            <ContentSdkText
              tag="h2"
              className="mazda-feature-card__title"
              field={card.title?.jsonValue}
            />
            <ContentSdkText
              tag="p"
              className="mazda-feature-card__teaser"
              field={card.teaser?.jsonValue}
            />
            {editing && (
              <div className="mazda-feature-card__modal-fields">
                <ContentSdkText
                  tag="div"
                  className="mazda-feature-card__modal-title"
                  field={card.modalTitle?.jsonValue}
                />
                <ContentSdkText
                  tag="div"
                  className="mazda-feature-card__modal-copy"
                  field={card.modalCopy?.jsonValue}
                />
              </div>
            )}
          </article>
        ))}
      </div>

      {current && (
        <div className="mazda-lightbox mazda-lightbox--split" role="dialog" aria-modal="true">
          <button
            type="button"
            className="mazda-lightbox__close"
            aria-label="Close"
            onClick={() => setOpen(null)}
          />
          <div className="mazda-split-modal">
            <div className="mazda-split-modal__media">
              <ContentSdkImage
                field={current.image?.jsonValue}
                className="mazda-split-modal__image"
                editable={false}
              />
            </div>
            <div className="mazda-split-modal__body">
              <h2 className="mazda-split-modal__title">
                {current.modalTitle?.jsonValue?.value || current.title?.jsonValue?.value}
              </h2>
              <p className="mazda-split-modal__copy">
                {current.modalCopy?.jsonValue?.value || current.teaser?.jsonValue?.value}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
