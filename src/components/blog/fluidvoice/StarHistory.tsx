import StarHistoryLive from '@/components/blog/fluidvoice/StarHistoryLive';
import {
  RELEASES,
  REPO,
  STAR_SAMPLES,
} from '@/components/blog/fluidvoice/data';

/** FluidVoice's GitHub stars from its first release to today, with its releases marked. */
export default function StarHistory() {
  return (
    <StarHistoryLive repo={REPO} samples={STAR_SAMPLES} events={RELEASES} />
  );
}
