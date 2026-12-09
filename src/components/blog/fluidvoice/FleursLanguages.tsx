import FleursLanguagesLive from '@/components/blog/fluidvoice/FleursLanguagesLive';
import {
  FLEURS,
  FLEURS_AVERAGE,
} from '@/components/blog/fluidvoice/benchmarks';

/** Word error rate on FLEURS in 24 languages, Parakeet TDT 0.6B v3 against Fluid Speech Pro. */
export default function FleursLanguages() {
  return <FleursLanguagesLive table={FLEURS} average={FLEURS_AVERAGE} />;
}
