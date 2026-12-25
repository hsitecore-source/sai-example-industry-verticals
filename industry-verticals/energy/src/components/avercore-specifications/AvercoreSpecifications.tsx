import { JSX } from 'react';
import { ComponentProps } from 'lib/component-props';
import {
  formatNumber,
  Hint,
  Ltr,
  Section,
  usePageTrim,
  useT,
} from '../non-sitecore/avercoreShared';

export const Default = (props: ComponentProps): JSX.Element => {
  const t = useT();
  const trim = usePageTrim();
  if (!trim) return <Hint name="Avercore Specifications" />;
  const { model } = trim;
  const row = (key: string, value: number | string, unit = ''): [string, string] | null =>
    value
      ? [t(key), `${typeof value === 'number' ? formatNumber(value, 1) : value} ${unit}`]
      : null;
  const groups: [string, ([string, string] | null)[]][] = [
    [
      t('performance'),
      [
        row('power', trim.power, 'kW'),
        row('torque', trim.torque, 'Nm'),
        row('sec0to100', trim.acceleration, 's'),
        row('topSpeed', trim.topSpeed, 'km/h'),
        row('drive', trim.drive),
        row('gearbox', trim.gearbox),
      ],
    ],
    [
      t(model.powertrain === 'electric' ? 'rangeAndCharging' : 'engineAndFuel'),
      [
        row('rangeTarget', trim.range, 'km'),
        row('battery', trim.batteryUsable, 'kWh'),
        row('acCharging', trim.acCharging, 'kW'),
        row('dcCharging', trim.dcPeak, 'kW'),
        row('tenToEighty', trim.dcTime, 'min'),
        row('engine', trim.engine, 'cc'),
        row('cylinders', trim.cylinders),
        row('fuel', trim.fuel, 'L/100 km'),
      ],
    ],
    [
      t('size'),
      [
        row('length', model.length, 'mm'),
        row('width', model.width, 'mm'),
        row('height', model.height, 'mm'),
        row('wheelbase', model.wheelbase, 'mm'),
        row('seats', model.seats),
        row('luggage', model.cargo, 'L'),
      ],
    ],
  ];
  return (
    <Section params={props.params} name="specs" id="specifications" title={t('specifications')}>
      <div className="av-specs__groups">
        {groups.map(([title, list]) => (
          <div key={title}>
            <h3>{title}</h3>
            <dl className="av-pairs">
              {list.map(
                (item) =>
                  item && (
                    <div key={item[0]}>
                      <dt>{item[0]}</dt>
                      <dd>
                        <Ltr>{item[1]}</Ltr>
                      </dd>
                    </div>
                  )
              )}
            </dl>
          </div>
        ))}
      </div>
      <p className="av-small">{t('targetsNote')}</p>
    </Section>
  );
};
