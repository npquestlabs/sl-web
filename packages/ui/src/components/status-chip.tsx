import { Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorIcon from '@mui/icons-material/ErrorOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CircleIcon from '@mui/icons-material/RadioButtonUnchecked';

type Tone = 'good' | 'waiting' | 'bad' | 'quiet';

const TONES = {
  good: { color: 'success', Icon: CheckCircleIcon },
  waiting: { color: 'warning', Icon: ScheduleIcon },
  bad: { color: 'error', Icon: ErrorIcon },
  quiet: { color: 'default', Icon: CircleIcon },
} as const;

/** What each status is called, and how it is shown, everywhere */
const STATUSES = {
  lease: {
    ACTIVE: ['Rented', 'good'],
    DRAFT: ['Being prepared', 'waiting'],
    PENDING: ['Waiting to be signed', 'waiting'],
    EXPIRED: ['Lease ended', 'bad'],
    TERMINATED: ['Ended early', 'quiet'],
    RENEWED: ['Renewed', 'quiet'],
    VACANT: ['Empty', 'quiet'],
  },
  account: {
    JOINED: ['Has an account', 'good'],
    NOT_JOINED: ['Not joined yet', 'waiting'],
  },
  maintenance: {
    PENDING: ['Waiting', 'waiting'],
    SCHEDULED: ['Visit planned', 'waiting'],
    IN_PROGRESS: ['Being fixed', 'waiting'],
    COMPLETED: ['Done', 'good'],
    CANCELED: ['Cancelled', 'quiet'],
  },
  // The same repairs, as the vendor who does them sees them
  job: {
    PENDING: ['New', 'waiting'],
    SCHEDULED: ['Visit planned', 'waiting'],
    IN_PROGRESS: ['Started', 'waiting'],
    COMPLETED: ['Done', 'good'],
    CANCELED: ['Cancelled', 'quiet'],
  },
  rent: {
    LATE: ['Late', 'bad'],
    DUE: ['Due now', 'waiting'],
    PAID: ['Nothing owed', 'good'],
  },
  payment: {
    PENDING: ['Waiting', 'waiting'],
    COMPLETED: ['Paid', 'good'],
    FAILED: ['Failed', 'bad'],
    REFUNDED: ['Refunded', 'quiet'],
    CANCELED: ['Cancelled', 'quiet'],
  },
} as const satisfies Record<string, Record<string, readonly [string, Tone]>>;

type Kind = keyof typeof STATUSES;

/** A status in plain words. Icon and text carry the meaning, not just colour */
export function StatusChip<K extends Kind>({
  kind,
  status,
}: {
  kind: K;
  status: keyof (typeof STATUSES)[K];
}) {
  const [label, tone] = STATUSES[kind][status] as readonly [string, Tone];
  const { color, Icon } = TONES[tone];
  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      icon={<Icon />}
      label={label}
    />
  );
}
