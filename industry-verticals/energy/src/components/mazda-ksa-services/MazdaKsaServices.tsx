'use client';

import { JSX, KeyboardEvent, useRef, useState } from 'react';
import clsx from 'clsx';
import {
  Field,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaKsaServiceFields,
  mazdaKsaItems,
  useMazdaKsaLabels,
} from '../non-sitecore/mazdaKsaShared';
import { MazdaKsaIcon } from '../non-sitecore/MazdaKsaIcon';

interface Fields {
  Title: Field<string>;
  Intro: Field<string>;
  Services: unknown;
}

export type MazdaKsaServicesProps = ComponentProps & {
  fields: Fields;
};

/** "Our Services" as tabs: pick a service on one side, its picture and details show on the other */
export const Default = (props: MazdaKsaServicesProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const { fields } = props;
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { isEditing, label } = useMazdaKsaLabels();

  if (!fields) {
    return (
      <div className={`component mazda-ksa mazda-ksa-services ${styles ?? ''}`} id={id}>
        <span className="is-empty-hint">Mazda KSA Services</span>
      </div>
    );
  }

  const services = mazdaKsaItems<MazdaKsaServiceFields>(fields.Services);
  const current = services[Math.min(active, services.length - 1)];
  const baseId = `mazda-ksa-services-${id || 'tabs'}`;

  // Arrow keys move between tabs; Home/End jump to the ends. The tab list is vertical on desktop
  // and horizontal on phones, so both arrow pairs work
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const steps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    let next = active;
    if (event.key in steps) next = (active + steps[event.key] + services.length) % services.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = services.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      className={`component mazda-ksa mazda-ksa-section mazda-ksa-services ${styles ?? ''}`}
      id={id}
    >
      <div className="mazda-ksa-wrap">
        <div className="mazda-ksa-section__head">
          <ContentSdkText tag="h2" className="mazda-ksa-section__title" field={fields.Title} />
          <ContentSdkText tag="p" className="mazda-ksa-section__intro" field={fields.Intro} />
        </div>

        {services.length > 0 && (
          <div className="mazda-ksa-services__layout">
            <div
              className="mazda-ksa-services__tabs"
              role="tablist"
              aria-label={label('mazda_ksa_services_nav')}
            >
              {services.map((service, i) => (
                <button
                  key={service.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${i}`}
                  aria-selected={i === active}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  className={clsx('mazda-ksa-services__tab', i === active && 'is-active')}
                  onClick={() => setActive(i)}
                  onKeyDown={onKeyDown}
                >
                  <span className="mazda-ksa-services__tab-icon">
                    <MazdaKsaIcon name={service.fields.Icon?.value} size={24} />
                  </span>
                  <span className="mazda-ksa-services__tab-text">
                    <ContentSdkText
                      tag="span"
                      className="mazda-ksa-services__tab-title"
                      field={service.fields.Title}
                    />
                    <ContentSdkText
                      tag="span"
                      className="mazda-ksa-services__tab-desc"
                      field={service.fields.Description}
                    />
                  </span>
                </button>
              ))}
            </div>

            {current && (
              <div
                className="mazda-ksa-services__panel"
                role="tabpanel"
                id={`${baseId}-panel`}
                aria-labelledby={`${baseId}-tab-${active}`}
              >
                <div className="mazda-ksa-services__visual">
                  {current.fields.Image?.value?.src || isEditing ? (
                    <ContentSdkImage
                      field={current.fields.Image}
                      className="mazda-ksa-services__image"
                    />
                  ) : (
                    <span className="mazda-ksa-services__placeholder">
                      <MazdaKsaIcon name={current.fields.Icon?.value} size={96} strokeWidth={1.2} />
                    </span>
                  )}
                </div>
                <div className="mazda-ksa-services__card">
                  <ContentSdkText
                    tag="h3"
                    className="mazda-ksa-services__title"
                    field={current.fields.Title}
                  />
                  <ContentSdkText
                    tag="p"
                    className="mazda-ksa-services__text"
                    field={current.fields.Description}
                  />
                  {(current.fields.Link?.value?.href || isEditing) && (
                    <ContentSdkLink
                      field={current.fields.Link}
                      className="mazda-ksa-btn mazda-ksa-btn--primary"
                    >
                      {!isEditing && (
                        <>
                          <span>
                            {current.fields.Link.value.text || label('mazda_ksa_learn_more')}
                          </span>
                          <MazdaKsaIcon
                            name="arrow"
                            size={18}
                            strokeWidth={2}
                            className="mazda-ksa-flip-rtl"
                          />
                        </>
                      )}
                    </ContentSdkLink>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
