/** The message in each locale, as written for the post in generaltranslation/gt-cloud#6035. */
export const MESSAGES = {
  en: {
    branches: { one: '# new message', other: '# new messages' },
    rest: '. Total: ',
  },
  ru: {
    branches: {
      one: '# новое сообщение',
      few: '# новых сообщения',
      many: '# новых сообщений',
      other: '# нового сообщения',
    },
    rest: '. Итого: ',
  },
} as const;

export type Locale = keyof typeof MESSAGES;

export const LOCALES: Locale[] = ['en', 'ru'];
