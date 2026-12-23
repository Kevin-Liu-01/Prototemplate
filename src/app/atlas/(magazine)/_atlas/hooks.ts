/* The two effect hooks Atlas uses in place of a bare useEffect:
   useMountEffect for mount-only work and useLayoutWork for dependency work
   before paint. */

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { DependencyList } from 'react';
import { useLocale } from 'gt-next';

import { useMounted } from '@generaltranslation/ui/hooks/use-mounted';

import { landingHref, type LandingPath } from './links';

export function useLandingHref(path: LandingPath) {
  const locale = useLocale();
  const mounted = useMounted();
  return landingHref(
    locale,
    path,
    mounted ? window.location.hostname : undefined
  );
}

/**
 * Runs an effect exactly once on mount, per repo policy against bare
 * useEffect, and runs its cleanup exactly once on unmount.
 *
 * React's StrictMode (on in next.config.ts) simulates an unmount right after
 * mount: it calls the cleanup and then the effect again, synchronously. A
 * plain "ran once" guard would skip that second call and leave the effect
 * torn down, so every listener registered here would be dead in dev. The
 * cleanup is therefore deferred by one task: the simulated re-run lands
 * first and cancels it, so the original setup stays live; a real unmount
 * has no re-run, and the deferred cleanup fires. The effect body itself
 * still runs at most once per mounted instance, so setup code that appends
 * DOM nodes without undoing them stays safe.
 */
export function useMountEffect(effect: () => void | (() => void)) {
  const cleanup = useRef<void | (() => void)>(undefined);
  const pending = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only by contract
  useEffect(() => {
    if (pending.current) {
      window.clearTimeout(pending.current);
      pending.current = 0;
    } else {
      cleanup.current = effect();
    }
    return () => {
      pending.current = window.setTimeout(() => {
        pending.current = 0;
        const dispose = cleanup.current;
        cleanup.current = undefined;
        if (dispose) dispose();
      }, 0);
    };
  }, []);
}

/** Long enough for hydration and a reload's restored scroll, and too short for a reader to act in. */
const SETTLE_MS = 250;

/** Marks the page's root once it has settled: until then it shows its state at once, with no transition (tokens.css). */
export function useSettled() {
  const root = useRef<HTMLDivElement>(null);
  useMountEffect(() => {
    const timer = window.setTimeout(() => {
      if (root.current) root.current.dataset.settled = '';
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  });
  return root;
}

export function isSettled(el: Element | null) {
  return Boolean(el?.closest('.gtp[data-settled]'));
}

type LayoutWork = () => void | (() => void);

type LayoutWorkOptions = {
  /** the values whose change runs the work again; empty or absent runs it once */
  dependencies?: DependencyList;
  /** run the gathered cleanups before every rerun, not only on unmount */
  revertOnUpdate?: boolean;
};

/**
 * Dependency work before paint, with useGSAP's timing and no GSAP, for the
 * shell's components that never tween (GSAP stays where tweens run). The
 * work runs in a layout effect on mount and whenever `dependencies`
 * change. A cleanup it returns is gathered and runs on unmount; with
 * `revertOnUpdate`, or with no dependencies, the gathered cleanups also run
 * before each rerun, as useGSAP's context revert does.
 */
export function useLayoutWork(
  work: LayoutWork,
  { dependencies = [], revertOnUpdate = false }: LayoutWorkOptions = {}
) {
  const cleanups = useRef<(() => void)[]>([]);
  const deferred = dependencies.length > 0 && !revertOnUpdate;

  const revert = () => {
    for (const cleanup of cleanups.current.splice(0)) cleanup();
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount only, as useGSAP's deferred revert
  useLayoutEffect(() => (deferred ? revert : undefined), []);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller's dependencies, as useGSAP takes them
  useLayoutEffect(() => {
    const cleanup = work();
    if (cleanup) cleanups.current.push(cleanup);
    return deferred ? undefined : revert;
  }, dependencies);
}
