import { flushSync } from 'react-dom';
import type { NavigateFunction } from 'react-router-dom';

/** Navigate with browser View Transitions when supported (morph / crossfade). */
export function navigateWithTransition(navigate: NavigateFunction, to: string) {
  const run = () => flushSync(() => navigate(to));

  if (typeof document !== 'undefined' && 'startViewTransition' in document) {
    (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(run);
    return;
  }

  run();
}
