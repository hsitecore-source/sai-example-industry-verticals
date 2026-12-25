import { JSX, useState } from 'react';
import { LinkField, Link as ContentSdkLink } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinLinkChild,
  AstonMartinQueryFields,
  hasLink,
  astonMartinChildren,
  useAstonMartinEditing,
  astonMartinLink,
} from '../non-sitecore/astonMartinShared';

type ModelNavDatasource = {
  modelLink: AstonMartinGql<LinkField>;
  ctaLink: AstonMartinGql<LinkField>;
  children?: { results: AstonMartinLinkChild[] };
};

export type AstonMartinModelNavProps = ComponentProps & {
  fields: AstonMartinQueryFields<ModelNavDatasource>;
};

/** Sticky model sub-navigation: model name, section links (Aston Martin Link children) and an outline CTA */
export const Default = (props: AstonMartinModelNavProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();
  const [open, setOpen] = useState(false);

  if (!ds) return <AstonMartinEmptyHint name="Aston Martin Model Nav" id={id} className={styles} />;

  const links = astonMartinChildren<AstonMartinLinkChild>(ds.children);

  return (
    <section className={`component aston-martin am-model-nav ${styles ?? ''}`} id={id}>
      <div className="am-model-nav__mobile">
        <span className="am-model-nav__mobile-title">{ds.modelLink?.jsonValue?.value?.text}</span>
        <button
          type="button"
          className={`am-model-nav__toggle ${open ? 'is-open' : ''}`}
          aria-label="Model menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        />
      </div>
      <div className={`am-model-nav__container ${open ? 'is-open' : ''}`}>
        <ul className="am-model-nav__links">
          <li>
            <ContentSdkLink
              field={astonMartinLink(ds.modelLink)}
              className="am-model-nav__link is-active"
            />
          </li>
          {links.map((l) => (
            <li key={l.id}>
              <ContentSdkLink field={astonMartinLink(l.link)} className="am-model-nav__link" />
            </li>
          ))}
        </ul>
        {(hasLink(ds.ctaLink?.jsonValue) || editing) && (
          <ContentSdkLink field={astonMartinLink(ds.ctaLink)} className="am-btn am-btn--outline" />
        )}
      </div>
    </section>
  );
};
