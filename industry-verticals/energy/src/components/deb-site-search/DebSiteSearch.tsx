import { JSX, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ComponentProps } from 'lib/component-props';
import { DebDatasource, Hint, Section, useEditing, useT } from '../non-sitecore/debShared';
import {
  DebHit,
  DebHitCard,
  DebPopular,
  DebSearchForm,
  DebSearchSettings,
  GROUPS,
  looksPrivate,
  popularSearches,
  sourceId,
  useDebSearch,
} from '../non-sitecore/debSearch';

export type DebSiteSearchProps = ComponentProps & {
  /** Datasource: the Header item, which holds the search source and the popular searches */
  fields: DebDatasource<DebSearchSettings>;
};

/** Results in groups, best group first. The search word lives in the address, so it can be shared. */
export const Default = (props: DebSiteSearchProps): JSX.Element | null => {
  const settings = props.fields?.data?.datasource;
  const t = useT();
  const editing = useEditing();
  const { asPath } = useRouter();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const { results, enabled, blocked, isLoading, isSuccess, isError } = useDebSearch(
    sourceId(settings),
    query
  );

  // The page is static, so the address is read after loading, and again when the header search changes it
  useEffect(() => {
    const word = new URLSearchParams(window.location.search).get('q') || '';
    setText(word);
    setQuery(word);
  }, [asPath]);

  if (!sourceId(settings) || editing) return <Hint name="DEB Site Search" />;

  const find = (word: string) => {
    setText(word);
    setQuery(word);
    const address = new URLSearchParams(window.location.search);
    if (word && !looksPrivate(word)) address.set('q', word);
    else address.delete('q');
    const rest = address.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${rest ? `?${rest}` : ''}`
    );
  };
  const groups = results.reduce<Record<string, DebHit[]>>((all, hit) => {
    if (GROUPS[hit.Kind]) (all[hit.Kind] ||= []).push(hit);
    return all;
  }, {});
  const none = enabled && isSuccess && !results.length;

  return (
    <Section params={props.params}>
      <DebSearchForm id="deb-find-q" text={text} onText={setText} onSearch={find} />
      <p role="status" className="deb-find__status">
        {blocked
          ? t('findPrivate')
          : !enabled
            ? ''
            : isError
              ? t('findError')
              : none
                ? t('findNone', { query })
                : isLoading && !results.length
                  ? ''
                  : t('findCount', { n: results.length })}
      </p>
      {(!enabled || none) && <DebPopular terms={popularSearches(settings)} onPick={find} />}
      {Object.entries(groups).map(([kind, hits]) => (
        <div className="deb-find__group" key={kind}>
          <h2>{t(GROUPS[kind])}</h2>
          <ul>
            {hits.map((hit) => (
              <li key={hit.Key}>
                <DebHitCard hit={hit} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
};
