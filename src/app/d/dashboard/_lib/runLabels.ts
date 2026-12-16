import type { StatusTone } from '../_components/StatusDot';
import type { RunStatus, StepStatus } from './fixtures';

export const RUN_STATUS_TONE: Record<RunStatus, StatusTone> = {
  COMPLETED: 'success',
  BLOCKED: 'warning',
  FAILED: 'error',
  RUNNING: 'progress',
  PENDING: 'idle',
  CANCELLED: 'idle',
};

export const STEP_STATUS_TONE: Record<StepStatus, StatusTone> = {
  COMPLETED: 'success',
  COMPLETED_WITH_WARNINGS: 'warning',
  FAILED: 'error',
  RUNNING: 'progress',
  PENDING: 'idle',
  SKIPPED: 'idle',
  CANCELLED: 'idle',
};

export const STEP_STATUS_NAMES: Record<StepStatus, string> = {
  COMPLETED: 'Done',
  COMPLETED_WITH_WARNINGS: 'Done with warnings',
  FAILED: 'Failed',
  RUNNING: 'Running',
  PENDING: 'Waiting',
  SKIPPED: 'Skipped',
  CANCELLED: 'Cancelled',
};
