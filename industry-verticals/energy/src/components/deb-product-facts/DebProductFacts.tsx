import { JSX } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebList,
  DebText,
  Hint,
  Section,
  SectionHead,
  useCountry,
} from '../non-sitecore/debShared';

type Fact = { id: string; label?: DebText; aE?: DebText; eG?: DebText; sA?: DebText };
type FactFields = { title?: DebText; note?: DebText; children?: DebList<Fact> };
export type DebProductFactsProps = ComponentProps & { fields: DebDatasource<FactFields> };

const COLUMN = { ae: 'aE', eg: 'eG', sa: 'sA' } as const;

type Layout = 'default' | 'tiles' | 'highlights';

/** Fees, rates and limits of the chosen country only */
const ProductFacts = ({
  fields,
  params,
  layout,
}: DebProductFactsProps & { layout: Layout }): JSX.Element => {
  const data = fields?.data?.datasource;
  const { key: country } = useCountry();
  if (!data) return <Hint name="DEB Product Facts" />;
  const facts = data.children?.results || [];
  const large = { default: 0, tiles: facts.length, highlights: 3 }[layout];
  const value = (item: Fact) => (
    <bdi>
      <ContentSdkText field={item[COLUMN[country]]?.jsonValue} />
    </bdi>
  );
  const boxes = facts.slice(0, large);
  const rows = facts.slice(large);
  return (
    <Section params={params} id="facts">
      <SectionHead title={data.title?.jsonValue} />
      {boxes.length > 0 && (
        <dl className={`deb-facts ${layout === 'highlights' ? 'is-highlights' : ''}`}>
          {boxes.map((item) => (
            <div className="deb-panel" key={item.id}>
              <dt>
                <ContentSdkText field={item.label?.jsonValue} />
              </dt>
              <dd>{value(item)}</dd>
            </div>
          ))}
        </dl>
      )}
      {rows.length > 0 && (
        <table className="deb-table">
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <th scope="row">
                  <ContentSdkText field={item.label?.jsonValue} />
                </th>
                <td>{value(item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div style={{ marginTop: 16 }}>
        <ContentSdkText tag="p" className="deb-small" field={data.note?.jsonValue} />
      </div>
    </Section>
  );
};

export const Default = (props: DebProductFactsProps): JSX.Element => (
  <ProductFacts {...props} layout="default" />
);
/** Every fact large in its own box */
export const Tiles = (props: DebProductFactsProps): JSX.Element => (
  <ProductFacts {...props} layout="tiles" />
);
/** The first three facts large, the rest in the table */
export const Highlights = (props: DebProductFactsProps): JSX.Element => (
  <ProductFacts {...props} layout="highlights" />
);
