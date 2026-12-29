import { FormEvent, JSX, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useSearch } from '@sitecore-content-sdk/nextjs/search';
import {
  Anchor,
  DebValue,
  Money,
  Ltr,
  useCatalog,
  useCountry,
  useOffers,
  useRoute,
  useT,
} from './debShared';
import { payment } from './debMath';

/** One record of the search source (template DEB Search Entry) */
export type DebHit = {
  Key: string;
  Title: string;
  Summary: string;
  Url: string;
  Kind: string;
};
/** Search settings, stored on the header's datasource */
export type DebSearchSettings = { searchSource?: DebValue; popular?: DebValue };

export const GROUPS: Record<string, string> = {
  product: 'findProducts',
  offer: 'findOffers',
  answer: 'findAnswers',
  branch: 'findBranches',
  news: 'findNews',
};
export const sourceId = (settings?: DebSearchSettings | null): string =>
  settings?.searchSource?.value?.trim() || '';
/** One search per line, written by the editor */
export const popularSearches = (settings?: DebSearchSettings | null): string[] =>
  (settings?.popular?.value || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Eight digits or more, spaces and dashes allowed: possibly a card, account or phone number */
export const looksPrivate = (text: string): boolean =>
  /(?:[\d\u0660-\u0669\u06F0-\u06F9][\s.-]*){8}/.test(text);

/** Everything that matches, without the offers and branches of other countries */
export const useDebSearch = (searchIndexId: string, text: string) => {
  const { locale } = useRoute();
  const country = useCountry();
  const { branches } = useCatalog();
  const offers = useOffers();
  const query = text.trim();
  const blocked = looksPrivate(query);
  const enabled = !!searchIndexId && query.length > 1 && !blocked;
  const search = useSearch<DebHit>({ searchIndexId, query, locale, pageSize: 50, enabled });
  const results = (enabled ? search.results : []).filter((hit) => {
    if (hit.Kind === 'offer') return offers.some((offer) => offer.key === hit.Key);
    if (hit.Kind === 'branch')
      return branches.some((branch) => branch.key === hit.Key && branch.country === country.key);
    return true;
  });
  return { ...search, results, enabled, blocked };
};

export const SearchIcon = (): JSX.Element => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path
      d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.3 15.3 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/** Prices come from the bank's own records, in the currency of the chosen country */
const Figures = ({ hit }: { hit: DebHit }): JSX.Element | null => {
  const t = useT();
  const country = useCountry();
  const { cards, loans } = useCatalog();
  if (hit.Kind !== 'product') return null;
  const card = cards.find((item) => item.key === hit.Key);
  if (card) {
    const fee = card.fee[country.key];
    return (
      <p className="deb-hit__figures">
        {t('yearlyFee')}: <strong>{fee ? <Money value={fee} /> : t('free')}</strong>
      </p>
    );
  }
  const loan = loans.find((item) => item.key === hit.Key);
  if (loan) {
    const amount = loan.defaultAmount * country.scale;
    const years = loan.maxMonths / 12;
    return (
      <p className="deb-hit__figures">
        {t('exampleRate')}:{' '}
        <strong>
          <Ltr>{loan.rate[country.key]}%</Ltr>
        </strong>
        <br />
        {t('monthlyPayment')}:{' '}
        <strong>
          <Money value={payment(amount, loan.rate[country.key], loan.maxMonths)} />
        </strong>{' '}
        (<Money value={amount} />, {t(years <= 10 ? 'yearsFew' : 'years', { n: years })})
      </p>
    );
  }
  if (hit.Key === 'savings')
    return (
      <p className="deb-hit__figures">
        {t('exampleRate')}:{' '}
        <strong>
          <Ltr>{country.savingsRate}%</Ltr>
        </strong>
      </p>
    );
  return null;
};

export const DebHitCard = ({
  hit,
  compact,
  onFollow,
}: {
  hit: DebHit;
  compact?: boolean;
  onFollow?: () => void;
}): JSX.Element => {
  const t = useT();
  const Title = compact ? 'p' : 'h3';
  return (
    <article className={`deb-hit ${compact ? 'is-compact' : ''}`}>
      {compact && <p className="deb-hit__kind">{t(GROUPS[hit.Kind])}</p>}
      <Title className="deb-hit__title">
        <Anchor href={hit.Url || '/'} onClick={onFollow}>
          {hit.Title}
        </Anchor>
      </Title>
      {(!compact || hit.Kind === 'answer') && <p>{hit.Summary}</p>}
      <Figures hit={hit} />
    </article>
  );
};

export const DebPopular = ({
  terms,
  onPick,
}: {
  terms: string[];
  onPick: (term: string) => void;
}): JSX.Element | null => {
  const t = useT();
  if (!terms.length) return null;
  return (
    <div className="deb-popular">
      <p>{t('findPopular')}</p>
      <div className="deb-chips">
        {terms.map((term) => (
          <button key={term} type="button" onClick={() => onPick(term)}>
            {term}
          </button>
        ))}
      </div>
    </div>
  );
};

export const DebSearchForm = ({
  id,
  text,
  onText,
  onSearch,
  focus,
}: {
  id: string;
  text: string;
  onText: (text: string) => void;
  onSearch: (text: string) => void;
  focus?: boolean;
}): JSX.Element => {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus) input.current?.focus();
  }, [focus]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(text.trim());
  };
  return (
    <form role="search" className="deb-find__form" onSubmit={submit}>
      <div className="deb-field">
        <label htmlFor={id}>{t('findLabel')}</label>
        <input
          ref={input}
          id={id}
          type="search"
          autoComplete="off"
          placeholder={t('findHint')}
          value={text}
          onChange={(event) => onText(event.target.value)}
        />
      </div>
      <button type="submit" className="deb-button">
        {t('findSubmit')}
      </button>
    </form>
  );
};

const useDebounced = (value: string): string => {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), 300);
    return () => clearTimeout(timer);
  }, [value]);
  return settled;
};

/** Panel under the header: live results while typing, Enter opens the search page */
export const DebQuickSearch = ({
  settings,
  onClose,
}: {
  settings: DebSearchSettings;
  onClose: () => void;
}): JSX.Element => {
  const t = useT();
  const router = useRouter();
  const { url } = useRoute();
  const [text, setText] = useState('');
  const query = useDebounced(text);
  const { results, enabled, blocked, isSuccess, isError } = useDebSearch(sourceId(settings), query);

  const open = (term: string) => {
    if (!term || looksPrivate(term)) return;
    onClose();
    router.push(`${url('/search')}?q=${encodeURIComponent(term)}`, undefined, { locale: false });
  };
  return (
    <div className="deb-quick" id="deb-quick">
      <DebSearchForm id="deb-quick-q" text={text} onText={setText} onSearch={open} focus />
      <p role="status" className="deb-find__status">
        {blocked
          ? t('findPrivate')
          : !enabled
            ? ''
            : isError
              ? t('findError')
              : isSuccess && !results.length
                ? t('findNone', { query: query.trim() })
                : ''}
      </p>
      {results.length > 0 ? (
        <>
          <ul className="deb-quick__hits">
            {results.slice(0, 5).map((hit) => (
              <li key={`${hit.Kind}-${hit.Key}`}>
                <DebHitCard hit={hit} compact onFollow={onClose} />
              </li>
            ))}
          </ul>
          <Anchor
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            className="deb-link"
            onClick={onClose}
          >
            {t('findAll')}
          </Anchor>
        </>
      ) : (
        <DebPopular terms={popularSearches(settings)} onPick={open} />
      )}
    </div>
  );
};
