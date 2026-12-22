/* gt-next for the Atlas mirror (src/app/atlas/(magazine)/_atlas), which
   tsconfig.json points `gt-next` at: Prototemplate serves Atlas in English
   only, so each call returns its source text with its variables filled in. */
import type { ReactNode } from 'react';

import { DEFAULT_LOCALE, LOCALES } from './locales';

type Vars = Record<string, unknown>;

/** Fills `{name}` with its variable, as gt-next does for the default locale. */
function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/** A tagged template's value, `${{ name: value }}` or a plain value. */
function valueOf(value: unknown): string {
  if (value && typeof value === 'object') return String(Object.values(value)[0] ?? '');
  return String(value);
}

export type Translate = (text: string | TemplateStringsArray, ...rest: unknown[]) => string;

export const translate: Translate = (text, ...rest) => {
  if (typeof text === 'string') return fill(text, rest[0] as Vars | undefined);
  return text.reduce((out, part, i) => out + part + (i < rest.length ? valueOf(rest[i]) : ''), '');
};

export function useGT(): Translate {
  return translate;
}

/** An encoded message in gt-next; here its text, filled. */
export function msg(text: string, vars?: Vars): string {
  return fill(text, vars);
}

/** A message as gt-next's useMessages reads it: its text. */
export function message(text?: string | null): string {
  return text ?? '';
}

export function useMessages(): typeof message {
  return message;
}

export function useLocale(): string {
  return DEFAULT_LOCALE;
}

export function getDefaultLocale(): string {
  return DEFAULT_LOCALE;
}

export function getLocales(): string[] {
  return [...LOCALES];
}

export function getLocaleProperties(locale: string): { code: string; languageCode: string; regionCode: string } {
  const max = new Intl.Locale(locale).maximize();
  return { code: locale, languageCode: max.language, regionCode: max.region ?? '' };
}

export function T({ children }: { children?: ReactNode; id?: string; context?: string }) {
  return children;
}

export function Var({ children }: { children?: ReactNode; name?: string }) {
  return children;
}

export function Num({ children, options }: { children?: ReactNode; options?: Intl.NumberFormatOptions; name?: string }) {
  return new Intl.NumberFormat(DEFAULT_LOCALE, options).format(Number(children));
}

export function GTProvider({ children }: { children?: ReactNode }) {
  return children;
}

/** The count's place in a plural form, as gt-next's `n` marks it. */
export const n = '\u0000n\u0000';

/** A plural form, written as a tagged template around `n`. */
export function part(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce((out, piece, i) => out + piece + (i < values.length ? String(values[i]) : ''), '');
}

/** The form English takes for the count, with the count in place of `n`. */
export function plural(vars: { n: number }, forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }): string {
  const form = forms[new Intl.PluralRules(DEFAULT_LOCALE).select(vars.n)] ?? forms.other;
  return form.replaceAll(n, String(vars.n));
}
