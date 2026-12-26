import { JSX, useEffect, useRef, useState } from 'react';
import { Text as ContentSdkText } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  SnDatasource,
  SnEmptyHint,
  SnField,
  SnTarget,
  SnValue,
  useEditing,
  usePageSector,
  useT,
} from '../non-sitecore/sitecorenationShared';

type Figure = {
  id: string;
  value: SnValue;
  unit: SnField;
  label: SnField;
  showOnHome: SnValue;
  sector: SnTarget<{ key: SnValue }>;
};

export type SitecoreNationKeyFiguresProps = ComponentProps & {
  /** Datasource: the folder of Figure items */
  fields: SnDatasource<{ children?: { results?: Figure[] } }>;
};

const DURATION = 1400;

/** Counts up once, when it scrolls into view. The final number is what the server renders. */
const Count = ({ value }: { value: string }): JSX.Element => {
  const target = Number(value.replace(/,/g, ''));
  const decimals = (value.split('.')[1] || '').length;
  const box = useRef<HTMLSpanElement>(null);
  const editing = useEditing();
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const element = box.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!element || editing || still || !Number.isFinite(target)) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / DURATION, 1);
          setShown(progress < 1 ? target * (1 - Math.pow(1 - progress, 3)) : null);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [editing, target]);

  // Western digits in both languages, like the dates and fees
  const format = (number: number) =>
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(number);
  const final = Number.isFinite(target) ? format(target) : value;

  return (
    <span ref={box} className="sn-figure__number" dir="ltr">
      <span className="sn-visually-hidden">{final}</span>
      <span aria-hidden="true">{shown === null ? final : format(shown)}</span>
    </span>
  );
};

/** C17: key figures. On a sector page only that sector's; elsewhere the ones ticked "Show on Home" */
export const Default = (props: SitecoreNationKeyFiguresProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const t = useT();
  const sector = usePageSector();
  const figures = (props.fields?.data?.datasource?.children?.results || []).filter(
    (item) =>
      item.value?.value &&
      (sector ? item.sector?.targetItem?.key?.value === sector : item.showOnHome?.value === '1')
  );
  if (!figures.length) return <SnEmptyHint name="SitecoreNation Key Figures" />;

  return (
    <section className={`component sitecorenation sn-figures ${styles ?? ''}`} id={id}>
      <div className="sn-container">
        <h2>{t('figures.title')}</h2>
        <dl className="sn-figures__list" data-count={figures.length}>
          {figures.map((item) => (
            <div key={item.id} className="sn-figure">
              <dt>
                <ContentSdkText field={item.label?.jsonValue} editable={false} />
              </dt>
              <dd>
                <Count value={item.value?.value || ''} />{' '}
                <ContentSdkText tag="span" field={item.unit?.jsonValue} editable={false} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
