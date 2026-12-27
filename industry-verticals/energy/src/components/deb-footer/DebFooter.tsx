import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Anchor,
  DebDatasource,
  DebImage,
  DebLinkItem,
  DebList,
  DebText,
  Hint,
  linkTarget,
  Picture,
} from '../non-sitecore/debShared';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';

type FooterFields = { logo?: DebImage; notice?: DebText; children?: DebList<DebLinkItem> };
export type DebFooterProps = ComponentProps & { fields: DebDatasource<FooterFields> };

/** Links by group and the notice. Also carries the branches, partners and transactions of the page. */
export const Default = (props: DebFooterProps): JSX.Element => {
  const footer = props.fields?.data?.datasource;
  if (!footer) return <Hint name="DEB Footer" />;
  const links = (footer.children?.results || []).filter((item) => linkTarget(item.link?.jsonValue));
  const groupOf = (item: DebLinkItem) => item.group?.jsonValue?.value || '';
  const groups = [...new Set(links.map(groupOf))];
  return (
    <div
      className={`component deb deb-footer ${props.params.styles ?? ''}`}
      id={props.params.RenderingIdentifier}
    >
      <div>
        <div className="deb-footer__about">
          <Picture field={footer.logo?.jsonValue} />
          <ContentSdkText tag="p" field={footer.notice?.jsonValue} />
        </div>
        {groups.map((group) => (
          <div key={group}>
            <strong>{group}</strong>
            <ul>
              {links
                .filter((item) => groupOf(item) === group)
                .map((item) => (
                  <li key={item.id}>
                    <Anchor href={linkTarget(item.link?.jsonValue)}>
                      {item.link?.jsonValue?.value.text}
                    </Anchor>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
