'use client';

import CallSiteDiff from '@/components/blog/paraglide/CallSiteDiff';
import ContextWindow from '@/components/blog/paraglide/ContextWindow';
import OrderSenses from '@/components/blog/paraglide/OrderSenses';
import TracingSteps from '@/components/blog/paraglide/TracingSteps';

import FigurePlate from './FigurePlate';

/** The Paraglide JS context post's four figures, each on its plate. */
export function CallSiteDiffPlate() {
  return (
    <FigurePlate tag='<CallSiteDiff />' label='A call site before and after it reads a Paraglide message'>
      <CallSiteDiff />
    </FigurePlate>
  );
}

export function ContextWindowPlate() {
  return (
    <FigurePlate tag='<ContextWindow />' label='The lines of context recorded for each message call in a file'>
      <ContextWindow />
    </FigurePlate>
  );
}

export function OrderSensesPlate() {
  return (
    <FigurePlate tag='<OrderSenses />' label='One message, order, read three ways by where it is used'>
      <OrderSenses />
    </FigurePlate>
  );
}

export function TracingStepsPlate() {
  return (
    <FigurePlate tag='<TracingSteps />' label='The four passes that trace a message, one at a time'>
      <TracingSteps />
    </FigurePlate>
  );
}
