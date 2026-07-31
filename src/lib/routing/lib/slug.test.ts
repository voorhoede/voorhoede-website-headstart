import { describe, expect, test } from 'vitest';
import type { SiteLocale } from '~/lib/datocms/schema';
import { getLocalizedSlug, getSlugFromPath } from './slug';

const mockLocales = ['en'] as SiteLocale[];
const pageSlugs = {
  en: 'example-page',
} as Record<SiteLocale, string>;

const record = {
  __typename: 'PageRecord' as const,
  id: '123',
  title: 'Example Page',
  slug: 'example-page',
  _allSlugLocales: mockLocales.map(
    (locale) => ({ locale, value: pageSlugs[locale] })
  ),
  parentPage: null,
};

describe('getLocalizedSlug', () => {
  test('returns slug in specific locale href for a given page record', () => {
    mockLocales.forEach(locale => {
      const slug = getLocalizedSlug({ locale, record });
      expect(slug).toBe(pageSlugs[locale]);
    });
  });

  test('falls back to non-localized slug when locale entry is missing', () => {
    const slug = getLocalizedSlug({
      locale: 'en',
      record: { slug: 'fallback-slug' },
    });
    expect(slug).toBe('fallback-slug');
  });
});

describe('getSlugFromPath', () => {
  const paths = [
    '/page-1',
    '/page-1/',
    '/page-1/?foo=bar',
    '/grand-parent/parent-slug/page-1',
  ];
  
  test('returns slug from path regardless of depth', () => {
    paths.forEach(path => {
      const slug = getSlugFromPath(path);
      expect(slug).toBe('page-1');
    });
  });
  
  test('returns undefined when path is root', () => {
    const slug = getSlugFromPath('/');
    expect(slug).toBe(undefined);
  });
  
  test('ignores duplicate slashes', () => {
    paths.map(path => `${path}//`).forEach(path => {
      const slug = getSlugFromPath(path);
      expect(slug).toBe('page-1');
    });
  });
});
