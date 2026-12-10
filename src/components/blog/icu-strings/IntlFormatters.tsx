'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { MDN_INTL } from '@/components/blog/icu-strings/links';

type Branch = { locale: string; output: string; input?: string };
type Formatter = {
  name: string;
  call: string;
  question: string;
  branches: Branch[];
};

const DATE = new Date(Date.UTC(2026, 2, 5));

const words = (locale: string, text: string) =>
  [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)]
    .filter((s) => s.isWordLike)
    .map((s) => s.segment)
    .join(' · ');

/** Every output is what Intl prints at render; nothing here is typed by hand. */
function formatters(question: (key: string) => string): Formatter[] {
  return [
    {
      name: 'Intl.NumberFormat',
      call: 'format(1234567.891)',
      question: question('number'),
      branches: ['en-US', 'de-DE', 'hi-IN'].map((locale) => ({
        locale,
        output: new Intl.NumberFormat(locale).format(1234567.891),
      })),
    },
    {
      name: 'Intl.PluralRules',
      call: 'select(21)',
      question: question('plural'),
      branches: ['en', 'ru', 'ar'].map((locale) => ({
        locale,
        output: new Intl.PluralRules(locale).select(21),
      })),
    },
    {
      name: 'Intl.DateTimeFormat',
      call: "format(new Date('2026-03-05'))",
      question: question('date'),
      branches: ['en-US', 'ja-JP', 'ru-RU'].map((locale) => ({
        locale,
        output: new Intl.DateTimeFormat(locale, {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(DATE),
      })),
    },
    {
      name: 'Intl.Locale',
      call: 'maximize()',
      question: question('locale'),
      branches: ['en', 'zh-TW', 'sr'].map((locale) => ({
        locale,
        output: new Intl.Locale(locale).maximize().toString(),
      })),
    },
    {
      name: 'Intl.Segmenter',
      call: "segment(text), { granularity: 'word' }",
      question: question('segment'),
      branches: [
        ['ja-JP', '東京都に住んでいます'],
        ['th-TH', 'สวัสดีตอนเช้า'],
        ['zh-CN', '我喜欢学习中文'],
      ].map(([locale, text]) => ({
        locale: locale!,
        input: text,
        output: words(locale!, text!),
      })),
    },
  ];
}

/** Three branches from a formatter to its outputs, in the connector's 100 by 100 box. */
const BRANCHES = [16.7, 50, 83.3].map(
  (to) => `M0,50 C45,50 55,${to} 100,${to}`
);

/** The five Intl formatters a message library calls, each answering one question in three locales. */
export default function IntlFormatters() {
  const gt = useGT();
  const questions: Record<string, string> = {
    number: gt('How is this number written?'),
    plural: gt('Which plural category is this number in?'),
    date: gt('How is this date written?'),
    locale: gt('What does this locale tag leave out?'),
    segment: gt('Where does one word end and the next begin?'),
  };
  const rows = formatters((key) => questions[key]!);

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u17.webp'
      label={gt(
        'Five Intl formatters, each answering one question in three locales'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: MDN_INTL, text: 'Intl, MDN' }]}
        />
      }
      testId='intl-formatters'
    >
      <ol className='grid'>
        {rows.map((f, i) => (
          <li
            key={f.name}
            className={`grid gap-4 py-6 sm:grid-cols-[minmax(0,15rem)_56px_minmax(0,1fr)] sm:gap-0 ${i > 0 ? 'border-t border-(--fig-hair)' : ''} ${i === 0 ? 'pt-0' : ''} ${i === rows.length - 1 ? 'pb-0' : ''}`}
          >
            <div className='flex flex-col justify-center gap-1.5'>
              <span className='font-mono text-[14px] text-(--fig-ink)'>
                {f.name}
              </span>
              <span className='font-mono text-[12px] text-(--fig-gutter)'>
                {f.call}
              </span>
              <span className='text-[14px] leading-snug text-(--fig-muted)'>
                {f.question}
              </span>
            </div>
            <svg
              aria-hidden='true'
              viewBox='0 0 100 100'
              preserveAspectRatio='none'
              className='hidden size-full overflow-visible sm:block'
            >
              {BRANCHES.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill='none'
                  stroke='var(--fig-accent-line)'
                  strokeWidth='1.5'
                  vectorEffect='non-scaling-stroke'
                />
              ))}
            </svg>
            <ul className='grid gap-2 border-l border-(--fig-accent-line) pl-4 sm:grid-rows-3 sm:gap-0 sm:border-0 sm:pl-4'>
              {f.branches.map((b) => (
                <li
                  key={b.locale}
                  className='flex min-w-0 items-baseline gap-3'
                >
                  <span className='w-12 shrink-0 font-mono text-[12px] text-(--fig-gutter)'>
                    {b.locale}
                  </span>
                  {b.input ? <span className='sr-only'>{b.input}</span> : null}
                  <span
                    lang={b.locale}
                    className='min-w-0 truncate text-[17px] text-(--fig-ink) sm:text-[19px]'
                  >
                    {b.output}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
