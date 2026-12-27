import { JSX, useState } from 'react';
import { Field, Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  DebDatasource,
  DebJson,
  DebList,
  DebText,
  Hint,
  Section,
  SectionHead,
  useT,
} from '../non-sitecore/debShared';

type QuestionFields = {
  title?: DebText;
  filter?: DebJson<Field<boolean>>;
  children?: DebList<{ id: string; question?: DebText; answer?: DebText }>;
};
export type DebQuestionsProps = ComponentProps & { fields: DebDatasource<QuestionFields> };

export const Default = (props: DebQuestionsProps): JSX.Element => {
  const data = props.fields?.data?.datasource;
  const t = useT();
  const [word, setWord] = useState('');
  if (!data) return <Hint name="DEB Questions" />;
  const search = word.trim().toLowerCase();
  const list = (data.children?.results || []).filter(
    (item) =>
      !search ||
      `${item.question?.jsonValue?.value} ${item.answer?.jsonValue?.value}`
        .toLowerCase()
        .includes(search)
  );
  return (
    <Section params={props.params}>
      <SectionHead title={data.title?.jsonValue} />
      {data.filter?.jsonValue?.value && (
        <div className="deb-field" style={{ maxWidth: 460, margin: '0 0 20px' }}>
          <label htmlFor="deb-search">{t('searchHelp')}</label>
          <input
            id="deb-search"
            type="search"
            value={word}
            onChange={(event) => setWord(event.target.value)}
          />
          <p className="deb-small" role="status">
            {search && (list.length ? t('answersFound', { n: list.length }) : t('noAnswers'))}
          </p>
        </div>
      )}
      <div className="deb-questions">
        {list.map((item) => (
          <details key={item.id}>
            <summary>
              <ContentSdkText tag="span" field={item.question?.jsonValue} />
            </summary>
            <ContentSdkText tag="p" field={item.answer?.jsonValue} />
          </details>
        ))}
      </div>
    </Section>
  );
};
