import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Chips,
  FieldLink,
  Hint,
  Picture,
  Section,
  SectionHead,
  ToolFields,
  useCatalog,
  useT,
} from '../non-sitecore/debShared';
import { findCard } from '../non-sitecore/debMath';

export type DebCardFinderProps = ComponentProps & { fields?: ToolFields };

const QUESTIONS = ['q1', 'q2', 'q3'] as const;
const REASONS: Record<string, string> = {
  'travel-card': 'becauseTravel',
  'cashback-card': 'becauseCashback',
  'premium-card': 'becausePremium',
};

/** Three questions, one card and the reason. Nothing is stored or sent. */
export const Default = (props: DebCardFinderProps): JSX.Element => {
  const { fields, params } = props;
  const t = useT();
  const { cards } = useCatalog();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  if (!fields?.Title || !cards.length) return <Hint name="DEB Card Finder" />;
  const given = QUESTIONS.map((question) => answers[question]).filter(Boolean);
  const key =
    given.length === QUESTIONS.length &&
    findCard(
      given,
      cards.map((card) => card.key)
    );
  const card = cards.find((item) => item.key === key);
  return (
    <Section params={params} tone="lilac" id="finder">
      <SectionHead title={fields.Title} intro={fields.Intro} />
      <div className="deb-pair" style={{ alignItems: 'stretch' }}>
        <div>
          {QUESTIONS.map((question) => (
            <fieldset className="deb-question" key={question}>
              <legend>{t(question)}</legend>
              <Chips
                label={t(question)}
                options={['a', 'b', 'c'].map((answer) => ({
                  value: `${question}${answer}`,
                  label: t(`${question}${answer}`),
                }))}
                value={answers[question]}
                onChange={(answer) => setAnswers({ ...answers, [question]: answer })}
              />
            </fieldset>
          ))}
        </div>
        <div className="deb-panel deb-result" aria-live="polite">
          {card ? (
            <>
              <p className="deb-small">{t('yourCard')}</p>
              <h3>{card.name}</h3>
              <div style={{ maxWidth: 300, margin: 'auto' }}>
                <Picture field={card.image} />
              </div>
              <p>{t(REASONS[card.key] || 'yourCard')}</p>
              <div className="deb-actions" style={{ justifyContent: 'center', margin: 0 }}>
                <FieldLink field={fields.Link} />
                <button
                  type="button"
                  className="deb-button is-second"
                  onClick={() => setAnswers({})}
                >
                  {t('startAgain')}
                </button>
              </div>
            </>
          ) : (
            <p>{t('answerAll')}</p>
          )}
        </div>
      </div>
    </Section>
  );
};
