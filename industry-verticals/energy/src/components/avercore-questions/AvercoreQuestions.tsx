import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import { AvDatasource, AvValue, Hint, Section } from '../non-sitecore/avercoreShared';

type QuestionFields = {
  title?: AvValue;
  children?: { results?: { id: string; question?: AvValue; answer?: AvValue }[] };
};
export type AvercoreQuestionsProps = ComponentProps & { fields: AvDatasource<QuestionFields> };

export const Default = (props: AvercoreQuestionsProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  if (!data) return <Hint name="Avercore Questions" />;
  return (
    <Section params={props.params} name="questions" title={data.title?.value}>
      {data.children?.results?.map((item) => (
        <details key={item.id}>
          <summary>{item.question?.value}</summary>
          <p>{item.answer?.value}</p>
        </details>
      ))}
    </Section>
  );
};
