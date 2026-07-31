import type { SiteLocale } from '~/lib/datocms/schema';

type FormatPreset = 'D MMM YYYY' | 'MMM' | 'D MMM';

/**
 * Format a date with Intl.
 * Supports both the object API used by ported blocks and the positional helper.
 */
export function formatDate(
  dateOrOptions:
    | string
    | Date
    | {
      date: string | Date;
      locale: string;
      format?: FormatPreset;
    },
  locale?: SiteLocale | string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  },
): string {
  if (
    typeof dateOrOptions === 'object'
    && dateOrOptions !== null
    && !(dateOrOptions instanceof Date)
    && 'date' in dateOrOptions
  ) {
    const { date, locale: objectLocale, format = 'D MMM YYYY' } = dateOrOptions;
    const value = typeof date === 'string' ? new Date(date) : date;
    if (format === 'MMM') {
      return new Intl.DateTimeFormat(objectLocale, { month: 'short' }).format(value);
    }
    if (format === 'D MMM') {
      return new Intl.DateTimeFormat(objectLocale, {
        day: 'numeric',
        month: 'short',
      }).format(value);
    }
    return new Intl.DateTimeFormat(objectLocale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(value);
  }

  return new Intl.DateTimeFormat(locale, options).format(new Date(dateOrOptions));
}

export default formatDate;
