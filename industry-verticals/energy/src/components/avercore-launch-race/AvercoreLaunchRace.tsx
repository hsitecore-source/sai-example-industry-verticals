import { JSX, useCallback, useEffect, useRef, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Hint,
  Ltr,
  Picture,
  Section,
  trimName,
  useCompared,
  useT,
} from '../non-sitecore/avercoreShared';

/** Each car reaches 100 km/h in its own real time. Reduced motion shows the finished race. */
export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const trims = useCompared();
  const [time, setTime] = useState<number | null>(null);
  const frame = useRef(0);
  const slowest = Math.max(...trims.map((trim) => trim.acceleration), 0);
  const cars = trims.map((trim) => trim.key).join();

  const stop = useCallback(() => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    setTime(null);
    return stop;
  }, [cars, stop]);

  if (!trims.length) return <Hint name="Avercore Launch Race" />;
  const start = () => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setTime(slowest);
    const begin = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min((now - begin) / 1000, slowest);
      setTime(seconds);
      if (seconds < slowest) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  const running = time !== null && time < slowest;
  return (
    <Section
      params={props.params}
      name="race"
      tone="av-stage"
      title={t('raceTitle')}
      intro={t('raceIntro')}
    >
      <div className="av-lanes" dir="ltr">
        {trims.map((trim) => {
          const share = Math.min((time ?? 0) / trim.acceleration, 1);
          return (
            <div key={trim.key} className={`av-lane ${share === 1 ? 'is-done' : ''}`}>
              <span className="av-lane__name">{trimName(trim)}</span>
              <span className="av-lane__speed">
                {share === 1 ? `${trim.acceleration} s` : `${Math.round(share * 100)} km/h`}
              </span>
              <div className="av-lane__track">
                <div style={{ insetInlineEnd: `calc((100% - var(--car)) * ${share * share})` }}>
                  <Picture field={trim.model.images.side} sizes="240px" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className="av-button" onClick={start} disabled={running}>
        {t(time === null ? 'startRace' : running ? 'racing' : 'raceAgain')}
      </button>
      <p className="av-hidden" aria-live="polite">
        {time !== null && !running && (
          <Ltr>{trims.map((trim) => `${trimName(trim)}: ${trim.acceleration} s`).join(', ')}</Ltr>
        )}
      </p>
    </Section>
  );
};
