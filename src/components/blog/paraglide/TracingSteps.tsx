import TracingStepsLive from '@/components/blog/paraglide/TracingStepsLive';
import { TOKENS } from '@/components/blog/paraglide/tokens';

/** The four passes that trace a message from the Paraglide JS context post, one at a time. */
export default function TracingSteps() {
  return <TracingStepsLive {...TOKENS.tracingSteps} />;
}
