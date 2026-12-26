import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './i18n/routing';

type Messages = Record<string, unknown>;

function isObject(value: unknown): value is Messages {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** English is the source of truth: any key a translation lacks falls back to it. */
function withFallback(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = base[key];
    result[key] = isObject(baseValue) && isObject(value) ? withFallback(baseValue, value) : value;
  }
  return result;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const english = (await import('../messages/en.json')).default as Messages;
  const messages =
    locale === 'en'
      ? english
      : withFallback(english, (await import(`../messages/${locale}.json`)).default as Messages);

  return { locale, messages };
});
