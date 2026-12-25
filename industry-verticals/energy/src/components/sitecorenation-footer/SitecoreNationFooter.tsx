import { JSX } from 'react';
import { ImageField, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  linkTarget,
  plain,
  SnAnchor,
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnImage,
  SnLink,
  SnTargets,
  useT,
} from '../non-sitecore/sitecorenationShared';

type SiteSettings = {
  siteName: SnField;
  logo: SnField<ImageField>;
  footerLinks: SnTargets<SnLink>;
  demoNotice: SnField;
};

export type SitecoreNationFooterProps = ComponentProps & { fields: SnDatasource<SiteSettings> };

/** C15: ministry name, links to existing pages and the fictional-government notice */
export const Default = (props: SitecoreNationFooterProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const settings = props.fields?.data?.datasource;
  const t = useT();
  if (!settings) return <SnEmptyHint name="SitecoreNation Footer" />;

  return (
    <div className={`component sitecorenation sn-footer ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <div className="sn-footer__top">
          <p className="sn-brand">
            <SnImage field={settings.logo} className="sn-brand__mark" sizes="55px" />
            <ContentSdkText tag="span" field={settings.siteName?.jsonValue} />
          </p>
          <ul>
            {(settings.footerLinks?.targetItems || []).map((item) => (
              <li key={item.id}>
                <SnAnchor href={linkTarget(item.target) || '/'}>{plain(item.label)}</SnAnchor>
              </li>
            ))}
          </ul>
        </div>
        <p className="sn-footer__notice">
          {plain(settings.demoNotice) ? (
            <ContentSdkText field={settings.demoNotice?.jsonValue} />
          ) : (
            t('footer.notice')
          )}
        </p>
      </div>
    </div>
  );
};
