import { JSX } from 'react';
import { RichText as ContentSdkRichText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  plain,
  SnAnchor,
  SnContext,
  SnEmptyHint,
  SnField,
  SnSector,
  SnTarget,
  SnValue,
  useT,
} from '../non-sitecore/sitecorenationShared';

export type SitecoreNationContentBodyProps = ComponentProps & {
  fields: SnContext<{
    summary: SnField;
    service: SnTarget<{ summary: SnField; audience: SnValue; sector: SnTarget<SnSector> }>;
    news: SnTarget<{ body: SnField }>;
    sector?: SnTarget<{ body: SnField }>;
  }>;
};

/** C09: service summary with sector and audience, article or sector body, or a way back to the services (the hero shows the summary) */
export const Default = (props: SitecoreNationContentBodyProps): JSX.Element | null => {
  const { styles, RenderingIdentifier: id } = props.params;
  const page = props.fields?.data?.contextItem;
  const t = useT();
  const service = page?.service?.targetItem;
  const news = page?.news?.targetItem;
  const pageSector = page?.sector?.targetItem;
  if (!plain(service?.summary || news?.body || pageSector?.body || page?.summary))
    return <SnEmptyHint name="SitecoreNation Content Body" />;

  const audience = service?.audience?.value;
  const sector = service?.sector?.targetItem?.title?.value;
  return (
    <section className={`component sitecorenation sn-body ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        {service && (
          <>
            <dl className="sn-facts">
              {sector && (
                <div>
                  <dt>{t('search.sector')}</dt>
                  <dd>{sector}</dd>
                </div>
              )}
              {audience && (
                <div>
                  <dt>{t('search.audience')}</dt>
                  <dd>{t(`audience.${audience}`)}</dd>
                </div>
              )}
            </dl>
            <SnAnchor href="#steps" className="sn-button sn-button--secondary">
              {t('cta.viewSteps')}
            </SnAnchor>
          </>
        )}
        {news && (
          <>
            <ContentSdkRichText className="sn-rich" field={news.body?.jsonValue} />
            <SnAnchor href="/news" className="sn-button sn-button--secondary">
              {t('cta.backToNews')}
            </SnAnchor>
          </>
        )}
        {pageSector && (
          <ContentSdkRichText className="sn-rich" field={pageSector.body?.jsonValue} />
        )}
        {!service && !news && !pageSector && (
          <SnAnchor href="/services" className="sn-button sn-button--secondary">
            {t('nav.services')}
          </SnAnchor>
        )}
      </div>
    </section>
  );
};
