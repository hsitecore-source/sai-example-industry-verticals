import type { SiteInfo } from '@sitecore-content-sdk/nextjs';
import allSites from '.sitecore/sites.json';

/**
 * Site lock for public demo hosts. A host built with NEXT_PUBLIC_LOCK_SITE=<site name> serves that site
 * only: every hostname resolves to it and all other sites on this app answer 404.
 * Hosts without the variable behave as before.
 */
export const lockedSite = process.env.NEXT_PUBLIC_LOCK_SITE || '';

const known = (allSites as SiteInfo[]).find((site) => site.name === lockedSite);

const sites: SiteInfo[] = lockedSite
  ? [{ language: 'en', ...known, name: lockedSite, hostName: '*' }]
  : (allSites as SiteInfo[]);

/** True when this host may show the given site */
export const isAllowedSite = (name?: string | null): boolean =>
  !lockedSite || name?.toLowerCase() === lockedSite.toLowerCase();

/** True when a request tries to reach another site by parameter or by an internal path */
export const isBlockedRequest = (url: URL): boolean =>
  !!lockedSite &&
  (url.searchParams.getAll('sc_site').some((name) => !isAllowedSite(name)) ||
    /_site_/i.test(decodeURIComponent(url.pathname)));

export default sites;
