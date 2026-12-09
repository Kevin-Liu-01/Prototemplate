import AccuracyVsSizeLive from '@/components/blog/fluidvoice/AccuracyVsSizeLive';
import { FLUID, OPEN_ASR } from '@/components/blog/fluidvoice/benchmarks';

/** Average word error rate against parameter count for the open models on the Open ASR Leaderboard. */
export default function AccuracyVsSize() {
  return <AccuracyVsSizeLive models={OPEN_ASR} highlight={FLUID} />;
}
