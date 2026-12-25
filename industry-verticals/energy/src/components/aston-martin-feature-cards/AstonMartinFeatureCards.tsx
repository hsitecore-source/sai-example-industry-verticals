import { JSX, useEffect, useState } from 'react';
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
  hasText,
  astonMartinChildren,
  useAstonMartinEditing,
} from '../non-sitecore/astonMartinShared';

type FeatureCard = AstonMartinChild<{
  image: AstonMartinGql<ImageField>;
  title: AstonMartinGql<Field<string>>;
  teaser: AstonMartinGql<Field<string>>;
  modalTitle: AstonMartinGql<Field<string>>;
  modalCopy: AstonMartinGql<Field<string>>;
}>;

type FeatureCardsDatasource = {
  title: AstonMartinGql<Field<string>>;
  children?: { results: FeatureCard[] };
};

export type AstonMartinFeatureCardsProps = ComponentProps & {
  fields: AstonMartinQueryFields<FeatureCardsDatasource>;
};

/** Three-up image cards (image, title, teaser); a card opens a 50/50 lightbox with the full text */
export const Default = (props: AstonMartinFeatureCardsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();
  const [open, setOpen] = useState<number | null>(null);
  const cards = astonMartinChildren<FeatureCard>(ds?.children);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!ds)
    return <AstonMartinEmptyHint name="Aston Martin Feature Cards" id={id} className={styles} />;

  const current = open !== null ? cards[open] : null;

  return (
    <section className={`component aston-martin am-feature-cards ${styles ?? ''}`} id={id}>
      {(hasText(ds.title?.jsonValue) || editing) && (
        <ContentSdkText tag="h1" className="am-feature-cards__title" field={ds.title?.jsonValue} />
      )}
      <div className="am-feature-cards__grid">
        {cards.map((card, i) => (
          <article key={card.id} className="am-feature-card">
            <button
              type="button"
              className="am-feature-card__trigger"
              onClick={() => !editing && setOpen(i)}
              aria-haspopup="dialog"
              aria-label={card.modalTitle?.jsonValue?.value || card.title?.jsonValue?.value || ''}
            >
              <div className="am-feature-card__media">
                <ContentSdkImage field={card.image?.jsonValue} className="am-feature-card__image" />
              </div>
            </button>
            {!editing && hasText(card.modalTitle?.jsonValue) && (
              <p className="am-feature-card__eyebrow">{card.modalTitle?.jsonValue?.value}</p>
            )}
            <ContentSdkText
              tag="h2"
              className="am-feature-card__title"
              field={card.title?.jsonValue}
            />
            <ContentSdkText
              tag="p"
              className="am-feature-card__teaser"
              field={card.teaser?.jsonValue}
            />
            {editing && (
              <div className="am-feature-card__modal-fields">
                <ContentSdkText
                  tag="div"
                  className="am-feature-card__modal-title"
                  field={card.modalTitle?.jsonValue}
                />
                <ContentSdkText
                  tag="div"
                  className="am-feature-card__modal-copy"
                  field={card.modalCopy?.jsonValue}
                />
              </div>
            )}
          </article>
        ))}
      </div>

      {current && (
        <div className="am-lightbox am-lightbox--split" role="dialog" aria-modal="true">
          <button
            type="button"
            className="am-lightbox__close"
            aria-label="Close"
            onClick={() => setOpen(null)}
          />
          <div className="am-split-modal">
            <div className="am-split-modal__media">
              <ContentSdkImage
                field={current.image?.jsonValue}
                className="am-split-modal__image"
                editable={false}
              />
            </div>
            <div className="am-split-modal__body">
              <h2 className="am-split-modal__title">
                {current.modalTitle?.jsonValue?.value || current.title?.jsonValue?.value}
              </h2>
              <p className="am-split-modal__copy">
                {current.modalCopy?.jsonValue?.value || current.teaser?.jsonValue?.value}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
