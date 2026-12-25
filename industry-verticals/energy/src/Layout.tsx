/**
 * This Layout is needed for Starter Kit.
 */
import { JSX, useEffect } from 'react';
import Head from 'next/head';
import { Placeholder, Field, Page, ImageField, DesignLibrary } from '@sitecore-content-sdk/nextjs';
import Scripts from 'src/Scripts';
import SitecoreStyles from 'src/components/content-sdk/SitecoreStyles';
import { useRouter } from 'next/router';

interface LayoutProps {
  page: Page;
}

interface RouteFields {
  [key: string]: unknown;
  Title?: Field;
  metadataTitle?: Field;
  MetaTitle?: Field;
  MetaDescription?: Field;
  metadataKeywords?: Field;
  metadataDescription?: Field;
  pageSummary?: Field;
  ogImage?: ImageField;
}

// Languages written right to left, matched on the locale's language part (ar-SA -> ar)
const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur'];

const Layout = ({ page }: LayoutProps): JSX.Element => {
  const router = useRouter();
  const { layout, mode } = page;
  const { route } = layout.sitecore;
  const fields = route?.fields as RouteFields;
  const mainClassPageEditing = mode.isEditing ? 'editing-mode' : 'prod-mode';
  const language = page.locale || layout.sitecore.context.language || 'en';
  const dir = RTL_LANGUAGES.includes(language.split('-')[0].toLowerCase()) ? 'rtl' : 'ltr';

  // Keep <html> in step with the page so scrollbars, form controls and selection follow the language
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  const metaDescription =
    fields?.MetaDescription?.value?.toString() ||
    fields?.metadataDescription?.value?.toString() ||
    fields?.pageSummary?.value?.toString() ||
    '';
  const metaKeywords = fields?.metadataKeywords?.value?.toString() || '';
  const ogTitle =
    fields?.MetaTitle?.value?.toString() || fields?.metadataTitle?.value?.toString() || 'Page';
  const ogImage = fields?.ogImage?.value?.src;
  const ogDescription =
    fields?.MetaDescription?.value?.toString() ||
    fields?.metadataDescription?.value?.toString() ||
    fields?.pageSummary?.value?.toString() ||
    '';
  const currentPath = router.asPath;
  const ogUrl = `${process.env.NEXT_PUBLIC_BASE_URL || ''}${currentPath}`;

  return (
    <>
      <Scripts />
      <SitecoreStyles layoutData={layout} />
      <Head>
        <title>
          {fields?.MetaTitle?.value?.toString() || fields?.Title?.value?.toString() || 'Page'}
        </title>
        <link rel="icon" href="/favicon.ico" />
        {metaDescription && <meta name="description" content={metaDescription} />}
        {metaKeywords && <meta name="keywords" content={metaKeywords} />}
        <link rel="icon" href="/favicon.ico" />
        {ogTitle && <meta property="og:title" content={ogTitle} />}
        {ogDescription && <meta property="og:description " content={ogDescription} />}
        {ogImage && <meta property="og:image" content={ogImage} />}
        {ogUrl && <meta property="og:url" content={ogUrl} />}
        {/* Custom meta tag for current relative path - used in Search */}
        {currentPath && <meta name="page-path" content={currentPath} />}
      </Head>

      {/* root placeholder for the app, which we add components to using route data */}
      <div className={mainClassPageEditing} dir={dir} lang={language}>
        {mode.isDesignLibrary ? (
          <DesignLibrary />
        ) : (
          <>
            <header className="sticky top-0 z-50">
              <div id="header">
                {route && <Placeholder name="headless-header" rendering={route} />}
              </div>
            </header>
            <main>
              <div id="content">
                {route && <Placeholder name="headless-main" rendering={route} />}
              </div>
            </main>
            <footer>
              <div id="footer">
                {route && <Placeholder name="headless-footer" rendering={route} />}
              </div>
            </footer>
          </>
        )}
      </div>
    </>
  );
};

export default Layout;
