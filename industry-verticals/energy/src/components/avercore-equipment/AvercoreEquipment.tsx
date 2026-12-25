import { JSX, useState } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  Chips,
  Hint,
  Ltr,
  Section,
  shortName,
  useCatalog,
  usePageTrim,
  useT,
} from '../non-sitecore/avercoreShared';

/** Model page: equipment of the chosen trim. Any other page: accessories that fit a chosen car. */
export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const { features, models, accessories } = useCatalog();
  const trim = usePageTrim();
  const [car, setCar] = useState('');
  if (!models.length) return <Hint name="Avercore Equipment" />;
  const key = trim?.model.key || car || models[0].key;
  const fitting = accessories.filter((item) => item.models.includes(key));
  const extras = fitting.length ? (
    <ul className="av-extras">
      {fitting.map((item) => (
        <li key={item.name}>{item.name}</li>
      ))}
    </ul>
  ) : (
    <p>{t('noAccessories')}</p>
  );

  if (!trim)
    return (
      <Section params={props.params} name="accessories" id="accessories" title={t('accessories')}>
        <Chips
          label={t('chooseCar')}
          value={key}
          onChange={setCar}
          options={models.map((model) => ({
            value: model.key,
            label: <Ltr>{shortName(model)}</Ltr>,
          }))}
        />
        {extras}
      </Section>
    );

  const list = features.filter(
    (item) => trim.standard.includes(item.key) || trim.optional.includes(item.key)
  );
  return (
    <Section params={props.params} name="equipment" tone="av-mist" title={t('equipment')}>
      <ul className="av-equipment__list">
        {list.map((item) => {
          const standard = trim.standard.includes(item.key);
          return (
            <li key={item.key}>
              <strong>
                <Ltr>{item.key}</Ltr>
              </strong>
              <span className={standard ? 'is-standard' : ''}>
                {t(standard ? 'standard' : 'optional')}
              </span>
              <p>{item.description}</p>
            </li>
          );
        })}
      </ul>
      <h3>{t('accessories')}</h3>
      {extras}
    </Section>
  );
};
