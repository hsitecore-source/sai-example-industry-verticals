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

/** Fees, rates and limits of the chosen country only */
export const Default = (props: DebProductFactsProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  const { key: country } = useCountry();
  if (!data) return <Hint name="DEB Product Facts" />;
  return (
    <Section params={props.params} id="facts">
      <SectionHead title={data.title?.jsonValue} />
      <table className="deb-table">
        <tbody>
          {data.children?.results?.map((item) => (
            <tr key={item.id}>
              <th scope="row">
                <ContentSdkText field={item.label?.jsonValue} />
              </th>
              <td>
                <bdi>
                  <ContentSdkText field={item[COLUMN[country]]?.jsonValue} />
                </bdi>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 16 }}>
        <ContentSdkText tag="p" className="deb-small" field={data.note?.jsonValue} />
      </div>
    </Section>
  );
};
