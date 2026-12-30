'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';

/**
 * The YC claim form, from gt-cloud apps/landing/src/components/pages/yc/
 * YcContactForm.tsx through the shared ContactFormPanel.tsx (#6114,
 * 2026-11-19): four required fields, each a label over its control, and a
 * full-width Claim deal button that takes the glow once every field is
 * filled. The terms line sits in the page's fine print (showConsent false).
 *
 * As on the mirror's contact page, the form never sends: submitting shows
 * a notice that points at the live form, in place of the shipped "Claim
 * received" state.
 */

type Field = {
  name: string;
  label: string;
  placeholder: string;
  type: 'email' | 'url' | 'text' | 'textarea';
};

const FIELDS: readonly Field[] = [
  { name: 'email', label: 'Email on your YC profile', placeholder: 'you@company.com', type: 'email' },
  {
    name: 'verificationUrl',
    label: 'YC verification link',
    placeholder: 'https://www.ycombinator.com/verify/...',
    type: 'url',
  },
  { name: 'companyName', label: 'Company Name', placeholder: 'Your company', type: 'text' },
  {
    name: 'translationNeeds',
    label: 'What do you want to translate?',
    placeholder: 'Your app, docs, or website, which languages, and your timeline.',
    type: 'textarea',
  },
];

const INPUT =
  'contact-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-md border bg-transparent px-3 py-2 transition-[color,box-shadow] outline-none focus-visible:ring-3';

export default function YcClaimForm() {
  const [form, setForm] = useState<Record<string, string>>(() =>
    Object.fromEntries(FIELDS.map((field) => [field.name, ''])),
  );
  const [noticed, setNoticed] = useState(false);
  const filled = FIELDS.every((field) => form[field.name]?.trim());

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNoticed(true);
  }

  const submit = (
    <button className='tc-btn tc-btn-solid tc-btn-lg w-full' type='submit'>
      Claim deal
    </button>
  );

  return (
    <form className='contact-form prpo-claim bg-transparent' onSubmit={onSubmit}>
      <div className='flex flex-col gap-6'>
        {FIELDS.map((field) => (
          <div className='contact-field flex flex-col gap-1.5' key={field.name}>
            <label className='text-sm font-medium' htmlFor={field.name}>
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                className={`${INPUT} resize-none`}
                id={field.name}
                name={field.name}
                placeholder={field.placeholder}
                required
                rows={6}
                value={form[field.name] ?? ''}
                onChange={(event) => setForm((state) => ({ ...state, [field.name]: event.target.value }))}
              />
            ) : (
              <input
                className={INPUT}
                id={field.name}
                name={field.name}
                placeholder={field.placeholder}
                required
                type={field.type}
                value={form[field.name] ?? ''}
                onChange={(event) => setForm((state) => ({ ...state, [field.name]: event.target.value }))}
              />
            )}
          </div>
        ))}
      </div>

      {/* mounted empty, so the notice is announced when it fills */}
      <p className='prpo-claim-notice' role='status'>
        {noticed ? (
          <>
            Nothing was sent. This reproduction isn&rsquo;t wired to the API; the live form at{' '}
            <a
              className='underline underline-offset-4'
              href='https://generaltranslation.com/enterprise/contact/yc'
              rel='noreferrer'
              target='_blank'
            >
              generaltranslation.com/enterprise/contact/yc
            </a>{' '}
            delivers to the team.
          </>
        ) : null}
      </p>

      <div className='prpo-claim-close'>
        {filled ? <span className='tc-glow prpo-claim-glow'>{submit}</span> : submit}
      </div>
    </form>
  );
}
