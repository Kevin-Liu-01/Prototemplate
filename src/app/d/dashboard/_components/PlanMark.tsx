import { PLAN_NAMES, type PlanId } from '../_lib/workspace';

/** The paid plan's name beside an org or enterprise; free shows nothing. */
export default function PlanMark({ planId }: { planId: PlanId }) {
  if (planId === 'free') return null;
  return (
    <span className='text-(--ink-2) shrink-0 rounded-md bg-(--group) px-2 text-[12px] leading-5 ring-1 ring-(--group-ring) ring-inset'>
      {PLAN_NAMES[planId]}
    </span>
  );
}
