import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebList,
  DebText,
  Hint,
  Ltr,
  Section,
  SectionHead,
} from '../non-sitecore/debShared';
import { amount } from '../non-sitecore/debMath';

type Figure = { id: string; label?: DebText; unit?: DebText; values?: DebText };
type FigureFields = { title?: DebText; note?: DebText; children?: DebList<Figure> };
export type DebKeyFiguresProps = ComponentProps & { fields: DebDatasource<FigureFields> };

/** Up to six invented figures with five-year bars. The note says that they are examples. */
export const Default = (props: DebKeyFiguresProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="DEB Key Figures" />;
  return (
    <Section params={props.params} tone="lilac">
      <SectionHead title={data.title?.jsonValue} />
      <div className="deb-grid">
        {data.children?.results?.map((item) => {
          const values = (item.values?.jsonValue?.value || '').split(',').map(Number);
          const top = Math.max(...values) || 1;
          const last = values.length - 1;
          return (
            <div className="deb-panel" key={item.id}>
              <ContentSdkText tag="p" field={item.label?.jsonValue} />
              <p>
                <span style={{ fontSize: 40, fontWeight: 300 }}>
                  <Ltr>{amount(values[last])}</Ltr>
                </span>{' '}
                <ContentSdkText tag="span" className="deb-small" field={item.unit?.jsonValue} />
              </p>
              <div className="deb-years">
                {values.map((value, index) => (
                  <div key={index}>
                    {value}
                    <div
                      style={{
                        height: (value / top) * 95,
                        background: `var(--deb-${index === last ? 'peach' : 'periwinkle'})`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 20 }}>
        <ContentSdkText tag="p" className="deb-small" field={data.note?.jsonValue} />
      </div>
    </Section>
  );
};
