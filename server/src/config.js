// Shop facts and business rules. Matches phoneelectrik.com.

export const SHOP = {
  name: 'Phone ElectriK',
  phoneDisplay: '(323) 348-6756',
  phoneE164: '+13233486756',
  email: 'info@phoneelectrik.com',
  address: '3025 Artesia Blvd STE 101, Torrance, CA 90504',
  mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=3025+Artesia+Blvd+STE+101,+Torrance,+CA+90504',
  timeZone: 'America/Los_Angeles',
  // 0 = Sunday. [open hour, close hour] in shop local time.
  hours: { 0: [10, 18], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] },
  warrantyDays: 90,
};

// RepairDesk ticket statuses, exactly as the shop uses them.
export const STATUS = {
  IN_PROGRESS: 'In Progress',
  WAITING_PART: 'Paid - Waiting for Part',
  READY_PAID: 'Ready - Paid',
  READY_NOT_PAID: 'Ready - Not Paid',
  PICKED_UP: 'Picked Up',
};

export const READY_STATUSES = new Set([STATUS.READY_PAID, STATUS.READY_NOT_PAID]);
export const isReady = (s) => READY_STATUSES.has(s);
export const isClosed = (s) => s === STATUS.PICKED_UP;

// What the customer sees for each status.
export const STATUS_VIEW = {
  [STATUS.IN_PROGRESS]: { headline: 'We’re working on it', step: 1, tone: 'progress' },
  [STATUS.WAITING_PART]: { headline: 'Waiting for a part', step: 1, tone: 'waiting' },
  [STATUS.READY_PAID]: { headline: 'Ready for pickup', step: 2, tone: 'ready' },
  [STATUS.READY_NOT_PAID]: { headline: 'Ready for pickup', step: 2, tone: 'ready' },
  [STATUS.PICKED_UP]: { headline: 'Picked up', step: 3, tone: 'done' },
};

export const RULES = {
  reminderAfterMs: 2 * 24 * 60 * 60 * 1000, // 2 days after Ready
  otpTtlMs: 10 * 60 * 1000, // sign-in codes last 10 minutes
  otpMaxAttempts: 5,
  sessionTtlMs: 30 * 24 * 60 * 60 * 1000, // stay signed in 30 days
  pollOverlapMs: 5 * 60 * 1000, // re-read the last 5 minutes each poll, in case of delays
  maxSendAttempts: 3,
};
