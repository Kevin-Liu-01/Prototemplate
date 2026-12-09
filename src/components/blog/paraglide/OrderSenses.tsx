import OrderSensesLive from '@/components/blog/paraglide/OrderSensesLive';
import { TOKENS } from '@/components/blog/paraglide/tokens';

/** One message, "order", read three ways, from the Paraglide JS context post. */
export default function OrderSenses() {
  return <OrderSensesLive {...TOKENS.orderSenses} />;
}
