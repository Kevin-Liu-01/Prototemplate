import ContextWindowLive from '@/components/blog/paraglide/ContextWindowLive';
import { TOKENS } from '@/components/blog/paraglide/tokens';

/** The context window from the Paraglide JS context post: pick a call and see the lines recorded for it. */
export default function ContextWindow() {
  return <ContextWindowLive {...TOKENS.contextWindow} />;
}
