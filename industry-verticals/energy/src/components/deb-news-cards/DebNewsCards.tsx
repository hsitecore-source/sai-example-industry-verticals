import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebLink,
  DebList,
  DebText,
  FieldLink,
  Hint,
  Ltr,
  Section,
  SectionHead,
} from '../non-sitecore/debShared';

type News = { id: string; title?: DebText; summary?: DebText; date?: DebText; link?: DebLink };
type NewsFields = { title?: DebText; children?: DebList<News> };
export type DebNewsCardsProps = ComponentProps & { fields: DebDatasource<NewsFields> };

const dateOf = (item: News): string => item.date?.jsonValue?.value || '';

export const Default = (props: DebNewsCardsProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="DEB News Cards" />;
  const news = [...(data.children?.results || [])].sort((a, b) =>
    dateOf(b).localeCompare(dateOf(a))
  );
  return (
    <Section params={props.params}>
      <SectionHead title={data.title?.jsonValue} />
      <div className="deb-grid">
        {news.map((item) => (
          <article className="deb-panel" key={item.id}>
            <p className="deb-small">
              <Ltr>{dateOf(item)}</Ltr>
            </p>
            <div style={{ margin: '10px 0 8px' }}>
              <ContentSdkText tag="h3" field={item.title?.jsonValue} />
            </div>
            <ContentSdkText tag="p" field={item.summary?.jsonValue} />
            <FieldLink field={item.link?.jsonValue} className="deb-link" />
          </article>
        ))}
      </div>
    </Section>
  );
};
