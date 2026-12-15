import type { ConnectionState } from '../_lib/fixtures';
import Pill, { type PillTone } from './Pill';

const STATUS: Record<ConnectionState, { tone: PillTone; label: string }> = {
  PENDING: { tone: 'plain', label: 'Awaiting verification' },
  ACTIVE: { tone: 'good', label: 'Active' },
  REVOKED: { tone: 'bad', label: 'Revoked' },
  ERROR: { tone: 'bad', label: 'Connection error' },
  DISCONNECTED: { tone: 'plain', label: 'Disconnected' },
};

export default function ConnectionStatus({ status }: { status: ConnectionState }) {
  const { tone, label } = STATUS[status];
  return <Pill tone={tone}>{label}</Pill>;
}
