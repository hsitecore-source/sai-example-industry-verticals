'use client';

import { JSX, useState } from 'react';
import clsx from 'clsx';
import {
  Field,
  Link as ContentSdkLink,
  LinkField,
  RichText as ContentSdkRichText,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaKsaFaqFields,
  mazdaKsaItems,
  useMazdaKsaLabels,
} from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Title: Field<string>;
  Subtitle: Field<string>;
  AllLabel: Field<string>;
  Faqs: unknown;
  ViewAllLink: LinkField;
}

export type MazdaKsaFaqProps = ComponentProps & {
  fields: Fields;
};

/** FAQs filtered by category chips, each question opening its answer */
export const Default = (props: MazdaKsaFaqProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const [category, setCategory] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const { isEditing, label } = useMazdaKsaLabels();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-faq ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA FAQ</span>
      </div>
    );
  }

  const faqs = mazdaKsaItems<MazdaKsaFaqFields>(fields.Faqs);
  const categories = Array.from(
    new Set(faqs.map((faq) => faq.fields.Category?.value?.trim()).filter((c): c is string => !!c))
  );
  // Pages shows every question so all of them can be edited
  const visible =
    isEditing || !category
      ? faqs
      : faqs.filter((faq) => faq.fields.Category?.value?.trim() === category);

  return (
    <section
      className={`component mazda-ksa mazda-ksa-section mazda-ksa-faq ${styles ?? ''}`}
      id={id}
    >
      <div className="mazda-ksa-wrap mazda-ksa-faq__inner">
        <div className="mazda-ksa-faq__head">
          <ContentSdkText tag="h2" className="mazda-ksa-section__title" field={fields.Title} />
          <ContentSdkText tag="p" className="mazda-ksa-faq__subtitle" field={fields.Subtitle} />
          {(fields.ViewAllLink?.value?.href || isEditing) && (
            <ContentSdkLink
              field={fields.ViewAllLink}
              className="mazda-ksa-btn mazda-ksa-btn--outline"
            />
          )}
        </div>

        <div className="mazda-ksa-faq__body">
          {categories.length > 0 && (
            <div
              className="mazda-ksa-faq__chips"
              role="group"
              aria-label={label('mazda_ksa_faq_categories')}
            >
              <button
                type="button"
                className={clsx('mazda-ksa-chip', !category && 'is-active')}
                aria-pressed={!category}
                onClick={() => setCategory(null)}
              >
                {isEditing ? (
                  <ContentSdkText field={fields.AllLabel} />
                ) : (
                  fields.AllLabel?.value || 'All'
                )}
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={clsx('mazda-ksa-chip', category === c && 'is-active')}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="mazda-ksa-faq__list">
            {visible.map((faq) => {
              const isOpen = isEditing || open === faq.id;
              const panelId = `mazda-ksa-faq-${faq.id}`;
              return (
                <div key={faq.id} className={clsx('mazda-ksa-faq__item', isOpen && 'is-open')}>
                  <h3 className="mazda-ksa-faq__q">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : faq.id)}
                    >
                      <ContentSdkText tag="span" field={faq.fields.Question} />
                      <MazdaKsaIcon name={isOpen ? 'minus' : 'plus'} size={20} strokeWidth={2.2} />
                    </button>
                  </h3>
                  <div id={panelId} className="mazda-ksa-faq__a" hidden={!isOpen}>
                    <ContentSdkRichText field={faq.fields.Answer} />
                    {isEditing && (
                      <ContentSdkText
                        tag="span"
                        className="mazda-ksa-faq__category-edit"
                        field={faq.fields.Category}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
