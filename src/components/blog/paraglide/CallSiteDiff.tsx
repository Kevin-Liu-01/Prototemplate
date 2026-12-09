import CallSiteDiffLive from '@/components/blog/paraglide/CallSiteDiffLive';
import { TOKENS } from '@/components/blog/paraglide/tokens';

/** The call-site diff from the Paraglide JS context post, as a figure the reader can flip; the code is highlighted at build time (tokens.ts). */
export default function CallSiteDiff() {
  return <CallSiteDiffLive {...TOKENS.callSite} />;
}
