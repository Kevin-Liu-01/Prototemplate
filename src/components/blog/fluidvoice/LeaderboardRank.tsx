import LeaderboardRankLive from '@/components/blog/fluidvoice/LeaderboardRankLive';
import {
  CLEAN_MODE,
  FLUID,
  OPEN_ASR,
  TEST_SETS,
} from '@/components/blog/fluidvoice/benchmarks';

/** The open models on the Open ASR Leaderboard, ranked by word error rate on the average and on each public test set. */
export default function LeaderboardRank() {
  return (
    <LeaderboardRankLive
      models={OPEN_ASR}
      sets={TEST_SETS}
      highlight={FLUID}
      cleanMode={CLEAN_MODE}
    />
  );
}
