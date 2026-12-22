'use client';

import { useLandingHref } from '../hooks';
import PressMark from './PressMark';

export default function HomeMark() {
  const href = useLandingHref('/home');
  return (
    <a className='gtp-homemark' href={href} aria-label='General Translation'>
      <PressMark />
    </a>
  );
}
