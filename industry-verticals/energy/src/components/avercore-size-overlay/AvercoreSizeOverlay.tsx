import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  formatNumber,
  Hint,
  Ltr,
  Picture,
  Section,
  shortName,
  Slider,
  useCompared,
  useT,
} from '../non-sitecore/avercoreShared';

/** Two cars on one scale, lined up at the front wheels' ground line and the nose */
export const Default = (props: ComponentProps): JSX.Element | null => {
  const t = useT();
  const trims = useCompared();
  const [mix, setMix] = useState(50);
  if (!trims.length) return <Hint name="Avercore Size Overlay" />;
  const a = trims[0].model;
  const b = trims.find((trim) => trim.model.key !== a.key)?.model;
  if (!b) return null;
  const longest = Math.max(a.length, b.length);
  const tallest = Math.max(a.height, b.height);
  const layer = (model: typeof a, opacity: number, name: string) => (
    <div
      className={`av-overlay__car is-${name}`}
      style={{
        width: `${(model.length / longest) * 100}%`,
        height: `${(model.height / tallest) * 100}%`,
      }}
    >
      <div style={{ opacity }}>
        <Picture field={model.images.side} alt={model.name} sizes="(min-width: 900px) 70vw, 95vw" />
      </div>
    </div>
  );
  return (
    <Section params={props.params} name="overlay" title={t('sizeTitle')} intro={t('sizeIntro')}>
      <div className="av-overlay" dir="ltr" style={{ aspectRatio: `${longest} / ${tallest}` }}>
        {layer(b, mix / 100, 'b')}
        {layer(a, 1 - mix / 100, 'a')}
      </div>
      <div className="av-overlay__mix" dir="ltr">
        <span className="is-a">{shortName(a)}</span>
        <Slider
          id="av-mix"
          label={t('blend')}
          output=""
          min={0}
          max={100}
          step={5}
          value={mix}
          onChange={setMix}
        />
        <span className="is-b">{shortName(b)}</span>
      </div>
      <dl className="av-figures">
        {(['length', 'height', 'wheelbase', 'cargo'] as const).map((key) => {
          const gap = a[key] - b[key];
          return (
            <div key={key}>
              <dt>{t(key === 'cargo' ? 'luggage' : key)}</dt>
              <dd>
                <Ltr>
                  {formatNumber(a[key])} / {formatNumber(b[key])} {key === 'cargo' ? 'L' : 'mm'}
                </Ltr>
                {gap !== 0 && (
                  <small>
                    <Ltr>{shortName(gap > 0 ? a : b)}</Ltr>{' '}
                    <Ltr>
                      +{formatNumber(Math.abs(gap))} {key === 'cargo' ? 'L' : 'mm'}
                    </Ltr>
                  </small>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </Section>
  );
};
