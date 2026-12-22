/* gt-next/server for the Atlas mirror: English only, as gt-next.tsx. */
import { DEFAULT_LOCALE } from './locales';
import { message, msg, translate } from './gt-next';

export async function getGT() {
  return translate;
}

export async function getLocale(): Promise<string> {
  return DEFAULT_LOCALE;
}

export async function getMessages() {
  return message;
}

export { msg };
