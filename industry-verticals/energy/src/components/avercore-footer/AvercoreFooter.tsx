import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  AvDatasource,
  AvImage,
  AvLinkItem,
  AvValue,
  Hint,
  linkTarget,
  Picture,
} from '../non-sitecore/avercoreShared';

type FooterFields = {
  logo?: AvImage;
  notice?: AvValue;
  children?: { results?: AvLinkItem[] };
};
export type AvercoreFooterProps = ComponentProps & { fields: AvDatasource<FooterFields> };

export const Default = (props: AvercoreFooterProps): JSX.Element => {
  const footer = props.fields?.data?.datasource;
  if (!footer) return <Hint name="Avercore Footer" />;
  const links = footer.children?.results || [];
  const groups = [...new Set(links.map((item) => item.group?.value || ''))];
  return (
    <div
      className={`component avercore av-footer av-stage ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
    >
      <div className="av-container">
        <Picture field={footer.logo?.jsonValue} alt="Avercore" className="av-footer__logo" />
        <div className="av-footer__groups">
          {groups.map((group) => (
            <ul key={group} aria-label={group}>
              <li>
                <strong>{group}</strong>
              </li>
              {links
                .filter((item) => (item.group?.value || '') === group)
                .map((item) => (
                  <li key={item.id}>
                    <Anchor href={linkTarget(item.link?.jsonValue) || '/'}>
                      {item.link?.jsonValue?.value.text}
                    </Anchor>
                  </li>
                ))}
            </ul>
          ))}
        </div>
        <p className="av-footer__notice">{footer.notice?.value}</p>
      </div>
    </div>
  );
};
