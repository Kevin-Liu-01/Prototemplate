/** A snippet split around the mistaken token, so the token can be marked. */
export type Code = [before: string, bad: string, after: string];

export type Mistake = {
  id: string;
  icu: Code;
  /** What @generaltranslation/icu 1.0.0-samsara.8 formatIcu does with the string (en, run 2026-12-09). */
  icuOutcome: { kind: 'throws' | 'silent' | 'unwritable'; text: string };
  template: Code;
  /** The error TypeScript reports on the template, as gt's types word it. */
  templateError: string;
};

export const MISTAKES: Mistake[] = [
  {
    id: 'plurla',
    icu: ['{count, ', 'plurla', ', one {# file} other {# files}}'],
    icuOutcome: {
      kind: 'throws',
      text: '"plurla" is not a type: use number, date, time, plural, select or selectordinal.',
    },
    template: ['t`${', 'plurla', '({ count }, { … })}`'],
    templateError: "Cannot find name 'plurla'. Did you mean 'plural'?",
  },
  {
    id: 'nmae',
    icu: ['Hello, {', 'nmae', '}!'],
    icuOutcome: {
      kind: 'throws',
      text: 'The ICU message variable "nmae" was not provided.',
    },
    template: ['t`Hello, ${{ ', 'nmae', ' }}!`'],
    templateError:
      "No value exists in scope for the shorthand property 'nmae'. Either declare one or provide an initializer.",
  },
  {
    id: 'in-progress',
    icu: ['{status, select, ', 'in-progress', ' {Running} done {Done}}'],
    icuOutcome: {
      kind: 'unwritable',
      text: 'A key has no white space or punctuation.',
    },
    template: ['select({ status }, { ', '"in-progress"', ': "Running", … })'],
    templateError:
      'ICU cannot write this key, which is empty or has whitespace or a character like - or .: map the value to a key without them, or use other',
  },
  {
    id: 'onee',
    icu: ['{count, plural, ', 'onee', ' {# file} other {# files}}'],
    icuOutcome: { kind: 'silent', text: '1 files' },
    template: ['plural({ count }, { ', 'onee', ': "One file", … })'],
    templateError: 'not a branch of this plural or select',
  },
  {
    id: 'missing-member',
    icu: ['{role, select, admin {Admins} ', 'other {}', '}'],
    icuOutcome: { kind: 'silent', text: '' },
    template: ['select({ role }, ', '{ admin: "Admins" }', ')'],
    templateError: "select needs a branch for 'member', or an other branch",
  },
];
