import { JSX, useRef } from 'react';
import { ComponentProps } from 'lib/component-props';
import { Hint, Ltr, Picture, Section, usePageModel, useT } from '../non-sitecore/avercoreShared';

const VIEWS = ['hero', 'interior', 'rear', 'side'] as const;

export const Default = (props: ComponentProps): JSX.Element | null => {
  const t = useT();
  const model = usePageModel();
  const strip = useRef<HTMLUListElement>(null);
  if (!model) return <Hint name="Avercore Gallery" />;
  const views = VIEWS.filter((view) => model.images[view]);
  if (views.length < 2) return null;
  const move = (step: number) => {
    const list = strip.current;
    if (!list) return;
    const start = list.getBoundingClientRect().left;
    const now = [...list.children].reduce(
      (best, item, index) =>
        Math.abs(item.getBoundingClientRect().left - start) < best[1]
          ? [index, Math.abs(item.getBoundingClientRect().left - start)]
          : best,
      [0, Infinity]
    )[0];
    const next = list.children[Math.max(0, Math.min(views.length - 1, now + step))];
    next?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  };
  return (
    <Section
      params={props.params}
      name="gallery"
      tone="av-stage"
      title={
        <>
          {t('gallery')} <Ltr>{model.name}</Ltr>
        </>
      }
    >
      <ul ref={strip} tabIndex={0} aria-label={t('gallery')} dir="ltr">
        {views.map((view) => (
          <li key={view} className={`is-${view}`}>
            <Picture
              field={model.images[view]}
              alt={`${model.name}: ${t(`view_${view}`)}`}
              sizes="(min-width: 900px) 70vw, 90vw"
            />
            <span dir="auto">{t(`view_${view}`)}</span>
          </li>
        ))}
      </ul>
      <div className="av-actions" dir="ltr">
        <button type="button" className="av-button av-ghost" onClick={() => move(-1)}>
          <span aria-hidden="true">←</span>
          <span className="av-hidden">{t('previous')}</span>
        </button>
        <button type="button" className="av-button av-ghost" onClick={() => move(1)}>
          <span aria-hidden="true">→</span>
          <span className="av-hidden">{t('next')}</span>
        </button>
      </div>
    </Section>
  );
};
