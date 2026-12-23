/** Each example's source; `text` is what a tag function receives as its strings, and `tree` and `formats` are what gt-i18n 12.0.0-samsara.21's `msg` returns for it. */
export const TAG_EXAMPLES = [
  {
    id: 'plain',
    source: 't`Hello, World!`',
    text: ['Hello, World!'],
    values: [],
    tree: 'Hello, World!',
    formats: {},
  },
  {
    id: 'variable',
    source: 't`Hello, ${{ name }}!`',
    text: ['Hello, ', '!'],
    values: ['{ name }'],
    tree: ['Hello, ', ['name'], '!'],
    formats: {},
  },
  {
    id: 'currency',
    source:
      't`Total: ${num({ price }, {\n  style: "currency",\n  currency,\n})}`',
    text: ['Total: ', ''],
    values: ['num({ price }, {\n  style: "currency",\n  currency,\n})'],
    tree: ['Total: ', ['price', 'number', 'currency']],
    formats: {
      price: {
        currency: 'USD',
      },
    },
  },
  {
    id: 'date',
    source:
      't`Ships ${date({ when }, {\n  month: "long",\n  day: "numeric",\n  timeZone,\n})}`',
    text: ['Ships ', ''],
    values: [
      'date({ when }, {\n  month: "long",\n  day: "numeric",\n  timeZone,\n})',
    ],
    tree: [
      'Ships ',
      [
        'when',
        'date',
        {
          day: 'numeric',
          month: 'long',
        },
      ],
    ],
    formats: {
      when: {
        timeZone: 'America/New_York',
      },
    },
  },
  {
    id: 'plural',
    source:
      't`${num({ count })} ${plural({ count }, {\n  one: "new message",\n  other: "new messages",\n})}`',
    text: ['', ' ', ''],
    values: [
      'num({ count })',
      'plural({ count }, {\n  one: "new message",\n  other: "new messages",\n})',
    ],
    tree: [
      ['count', 'number'],
      ' ',
      [
        'count',
        'plural',
        {
          one: 'new message',
          other: 'new messages',
        },
      ],
    ],
    formats: {},
  },
  {
    id: 'nested',
    source:
      't`${select({ role }, {\n  admin: part`${plural({ count }, {\n    one: "One report to review",\n    other: "Reports to review",\n  })}`,\n  other: "Nothing to review",\n})}`',
    text: ['', ''],
    values: [
      'select({ role }, {\n  admin: part`${plural({ count }, {\n    one: "One report to review",\n    other: "Reports to review",\n  })}`,\n  other: "Nothing to review",\n})',
    ],
    tree: [
      [
        'role',
        'select',
        {
          admin: [
            [
              'count',
              'plural',
              {
                one: 'One report to review',
                other: 'Reports to review',
              },
            ],
          ],
          other: 'Nothing to review',
        },
      ],
    ],
    formats: {},
  },
] as const;
