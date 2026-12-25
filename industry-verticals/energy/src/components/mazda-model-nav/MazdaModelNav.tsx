import { JSX, useState } from 'react';
import { LinkField, Link as ContentSdkLink } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaEmptyHint,
  MazdaGql,
  MazdaLinkChild,
  MazdaQueryFields,
  hasLink,
  mazdaChildren,
  useMazdaEditing,
  mazdaLink,
} from '../non-sitecore/mazdaShared';

type ModelNavDatasource = {
  modelLink: MazdaGql<LinkField>;
  ctaLink: MazdaGql<LinkField>;
  children?: { results: MazdaLinkChild[] };
};

export type MazdaModelNavProps = ComponentProps & {
  fields: MazdaQueryFields<ModelNavDatasource>;
};

/** Sticky model sub-navigation: model name, section links (Mazda Link children) and an outline CTA */
export const Default = (props: MazdaModelNavProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();
  const [open, setOpen] = useState(false);

  if (!ds) return <MazdaEmptyHint name="Mazda Model Nav" id={id} className={styles} />;

  const links = mazdaChildren<MazdaLinkChild>(ds.children);

  return (
    <section className={`component mazda mazda-model-nav ${styles ?? ''}`} id={id}>
      <div className="mazda-model-nav__mobile">
        <span className="mazda-model-nav__mobile-title">
          {ds.modelLink?.jsonValue?.value?.text}
        </span>
        <button
          type="button"
          className={`mazda-model-nav__toggle ${open ? 'is-open' : ''}`}
          aria-label="Model menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        />
      </div>
      <div className={`mazda-model-nav__container ${open ? 'is-open' : ''}`}>
        <ul className="mazda-model-nav__links">
          <li>
            <ContentSdkLink
              field={mazdaLink(ds.modelLink)}
              className="mazda-model-nav__link is-active"
            />
          </li>
          {links.map((l) => (
            <li key={l.id}>
              <ContentSdkLink field={mazdaLink(l.link)} className="mazda-model-nav__link" />
            </li>
          ))}
        </ul>
        {(hasLink(ds.ctaLink?.jsonValue) || editing) && (
          <ContentSdkLink field={mazdaLink(ds.ctaLink)} className="mazda-btn mazda-btn--outline" />
        )}
      </div>
    </section>
  );
};
