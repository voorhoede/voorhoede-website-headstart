import type { SiteLocale } from '~/lib/datocms/schema';

type SlugRecord = {
  slug?: string | null;
};

export const getBlogHref = ({ locale }: { locale: SiteLocale }) => {
  return `/${locale}/blog/`;
};

export const getBlogPageHref = ({
  locale,
  page,
}: {
  locale: SiteLocale;
  page: number;
}) => {
  if (page <= 1) {
    return getBlogHref({ locale });
  }
  return `/${locale}/blog/page/${page}/`;
};

export const getBlogTagHref = ({
  locale,
  slug,
  page = 1,
}: {
  locale: SiteLocale;
  slug: string;
  page?: number;
}) => {
  if (page <= 1) {
    return `/${locale}/blog/tag/${slug}/`;
  }
  return `/${locale}/blog/tag/${slug}/page/${page}/`;
};

export const getBlogPostHref = ({
  locale,
  record,
}: {
  locale: SiteLocale;
  record: SlugRecord;
}) => {
  return `/${locale}/blog/${record.slug}/`;
};

export const getEventHref = ({
  locale,
  record,
}: {
  locale: SiteLocale;
  record: SlugRecord;
}) => {
  return `/${locale}/events/${record.slug}/`;
};

export const getPersonHref = ({
  locale,
  record,
}: {
  locale: SiteLocale;
  record: SlugRecord;
}) => {
  return `/${locale}/team/${record.slug}/`;
};
