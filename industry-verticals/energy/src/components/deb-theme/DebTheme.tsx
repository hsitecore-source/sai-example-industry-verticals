import { JSX } from 'react';
import Head from 'next/head';
import { ComponentProps } from 'lib/component-props';
import { DebDatasource, DebValue, Hint } from '../non-sitecore/debShared';

const COLOURS = ['blue', 'navy', 'disc', 'peach', 'lilac', 'periwinkle'];
export type DebThemeProps = ComponentProps & { fields: DebDatasource<Record<string, DebValue>> };

/** Brand colours for the whole site, plus the card and loan records every component reads */
export const Default = (props: DebThemeProps): JSX.Element | null => {
  const theme = props.fields?.data?.datasource;
  if (!theme) return <Hint name="DEB Theme" />;
  // Only plain hex colours reach the style tag
  const rules = COLOURS.map((name) => [name, theme[name]?.value?.trim() || ''])
    .filter(([, value]) => /^#[0-9a-f]{3,8}$/i.test(value))
    .map(([name, value]) => `--deb-${name}:${value}`)
    .join(';');
  return (
    <>
      <Head>
        <meta name="robots" content="noindex,nofollow" key="robots" />
      </Head>
      {rules && <style>{`.deb{${rules}}`}</style>}
    </>
  );
};
