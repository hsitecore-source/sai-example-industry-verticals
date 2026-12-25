import { JSX } from 'react';
import Head from 'next/head';
import { ComponentProps } from 'lib/component-props';
import { AvDatasource, AvValue, Hint } from '../non-sitecore/avercoreShared';

const COLOURS = {
  Graphite: 'graphite',
  Night: 'night',
  Teal: 'teal',
  TealOnDark: 'teal-light',
  TealOnMist: 'teal-deep',
  Mist: 'mist',
  Silver: 'silver',
} as const;
type ThemeFields = Record<string, AvValue>;
export type AvercoreThemeProps = ComponentProps & { fields: AvDatasource<ThemeFields> };

/** Only plain colours, sizes and font names reach the style tag */
const safe = (value?: string) => (/^[#\w\s.,()%'"-]{1,120}$/.test(value || '') ? value : undefined);

/** Brand tokens for the whole site, plus the catalogue query (models, trims) every component reads */
export const Default = (props: AvercoreThemeProps): JSX.Element | null => {
  const theme = props.fields?.data?.datasource;
  if (!theme) return <Hint name="Avercore Theme" />;
  const field = (name: string) => safe(theme[name[0].toLowerCase() + name.slice(1)]?.value?.trim());
  const rules = [
    ...Object.entries(COLOURS).map(([name, token]) => [`--av-${token}`, field(name)]),
    ['--av-radius', field('CardRadius')],
    ['--av-radius-button', field('ButtonRadius')],
    ['--av-font', field('FontFamily')],
  ]
    .filter(([, value]) => value)
    .map(([token, value]) => `${token}:${value}`)
    .join(';');
  return (
    <>
      <Head>
        <meta name="robots" content="noindex,nofollow" key="robots" />
      </Head>
      {rules && <style>{`.avercore{${rules}}`}</style>}
    </>
  );
};
