'use client';

import { CheckIcon, Square2StackIcon } from '@heroicons/react/16/solid';
import { useRef, useState } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

/**
 * The figures' copy control, in place of gt-cloud's CodeBlockCopyButton
 * (packages/ui code-block.tsx): the same behavior in a 24px ghost button,
 * the check for two seconds after a copy, and the result said to a screen
 * reader. A failed copy leaves the button as it was.
 */
export default function CopyButton({ value, className = '' }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useMountEffect(() => () => clearTimeout(timeout.current));

  return (
    <>
      <button
        type='button'
        data-copied={copied || undefined}
        aria-label={copied ? 'Copied' : 'Copy'}
        className={`inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] ${className}`}
        onClick={() => {
          navigator.clipboard
            .writeText(value)
            .then(() => {
              setCopied(true);
              clearTimeout(timeout.current);
              timeout.current = setTimeout(() => setCopied(false), 2000);
            })
            .catch(() => {});
        }}
      >
        {copied ? <CheckIcon aria-hidden='true' className='size-3.5' /> : <Square2StackIcon aria-hidden='true' className='size-3.5' />}
      </button>
      <span aria-live='polite' className='sr-only'>
        {copied ? 'Copied' : ''}
      </span>
    </>
  );
}
