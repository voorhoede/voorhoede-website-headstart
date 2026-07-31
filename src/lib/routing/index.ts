import type {
  BlogPostRouteFragment,
  EventRouteFragment,
  FileRouteFragment,
  HomeRouteFragment,
  PageRouteFragment,
  PersonRouteFragment,
} from '~/lib/datocms/types';
import type { SiteLocale } from '~/lib/datocms/schema';
import { getLocale } from '~/lib/i18n';
import { getPagePath, type PageRouteWithParents } from './page';
import { getFileHref } from './file';
import { getBlogPostHref, getEventHref, getPersonHref } from './record-href';

export type PageUrl = {
  locale: SiteLocale,
  pathname: string,
};

export type RecordRoute =
  | BlogPostRouteFragment
  | EventRouteFragment
  | FileRouteFragment
  | HomeRouteFragment
  | PageRouteFragment
  | PersonRouteFragment;

export { getFileHref } from './file';
export {
  getBlogHref,
  getBlogPageHref,
  getBlogPostHref,
  getBlogTagHref,
  getEventHref,
  getPersonHref,
} from './record-href';
export { formatBreadcrumb, type Breadcrumb } from './lib/breadcrumbs';
export { getSlugFromPath } from './lib/slug';
export { htmlToMarkdownPath, isMarkdownApiPath, markdownToHtmlPath } from './markdown';

export const getHomeHref = ({ locale = getLocale() } = {}) => {
  return `/${locale}/`;
};

export const getPageHref = ({ locale, record }: { locale: SiteLocale, record: PageRouteWithParents }) => {
  return `/${locale}/${getPagePath({ page: record, locale })}/`;
};

/**
 * Determine pathname based on locale and record type
 */
export const getHref = (
  { locale, record }: { locale: SiteLocale, record: RecordRoute }
) => {
  const homeUrl = getHomeHref({ locale });
  if (!record) {
    return homeUrl;
  }
  if (record.__typename === 'FileRecord') {
    return getFileHref(record);
  }
  if (record.__typename === 'HomePageRecord') {
    return homeUrl;
  }
  if (record.__typename === 'PageRecord') {
    return getPageHref({ locale, record });
  }
  if (record.__typename === 'BlogPostRecord') {
    return getBlogPostHref({ locale, record });
  }
  if (record.__typename === 'EventRecord') {
    return getEventHref({ locale, record });
  }
  if (record.__typename === 'PersonRecord') {
    return getPersonHref({ locale, record });
  }
  return homeUrl;
};
