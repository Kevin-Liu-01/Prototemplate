/* @generaltranslation/ui's useMounted: true from the first effect on. */
import { useState } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useMountEffect(() => setMounted(true));
  return mounted;
}
