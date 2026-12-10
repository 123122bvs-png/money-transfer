import type { ArenaContact } from '../types';

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(value: number): string {
  return usdFormatter.format(roundCurrency(value));
}

export function formatTransactionDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);

  if (diffSec < 60) {
    return 'Just now';
  }
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return `Today, ${timeStr}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) {
    return `Yesterday, ${timeStr}`;
  }

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }) + ` · ${timeStr}`;
}

export function formatFullTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function generateReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const digits = Math.floor(1000 + Math.random() * 9000);
  const c1 = chars[Math.floor(Math.random() * chars.length)];
  const c2 = chars[Math.floor(Math.random() * chars.length)];
  return `TXN-${digits}${c1}${c2}`;
}

const ARENA_ID_REGEX = /^@[a-zA-Z0-9._-]{2,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidRecipient(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;
  return ARENA_ID_REGEX.test(trimmed) || EMAIL_REGEX.test(trimmed);
}

const FALLBACK_TONES = [
  'bg-[#0F3460] text-white',
  'bg-[#1E40AF] text-white',
  'bg-[#0E7490] text-white',
  'bg-[#1E293B] text-white',
  'bg-[#312E81] text-white',
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function resolveRecipientDetails(
  rawInput: string,
  contacts: ArenaContact[]
): {
  name: string;
  handle: string;
  initials: string;
  avatarTone: string;
  matchedContact?: ArenaContact;
} {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();

  const match = contacts.find(
    (c) =>
      c.arenaId.toLowerCase() === lower ||
      c.email.toLowerCase() === lower ||
      c.name.toLowerCase() === lower
  );

  if (match) {
    return {
      name: match.name,
      handle: match.arenaId,
      initials: match.initials,
      avatarTone: match.avatarTone,
      matchedContact: match,
    };
  }

  // Derive clean display name from email or @ArenaID
  if (trimmed.startsWith('@')) {
    const clean = trimmed.slice(1);
    const spaced = clean
      .replace(/[._-]+/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .trim();
    const displayName =
      spaced
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ') || clean;
    const words = displayName.split(/\s+/).filter(Boolean);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : clean.slice(0, 2).toUpperCase();

    return {
      name: displayName,
      handle: trimmed,
      initials,
      avatarTone: FALLBACK_TONES[hashString(lower) % FALLBACK_TONES.length],
    };
  }

  // Email format
  const localPart = trimmed.split('@')[0] || trimmed;
  const words = localPart
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const displayName =
    words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || trimmed;
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : localPart.slice(0, 2).toUpperCase();

  return {
    name: displayName,
    handle: trimmed.toLowerCase(),
    initials,
    avatarTone: FALLBACK_TONES[hashString(lower) % FALLBACK_TONES.length],
  };
}

export function sanitizeAmountInput(raw: string): string {
  // Remove anything except digits and a single decimal point
  let cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = `${parts[0]}.${parts.slice(1).join('')}`;
  }
  const [integerPart, decimalPart] = cleaned.split('.');
  // Strip redundant leading zeros (keep single "0" before decimal or alone)
  const normalizedInt =
    integerPart.length > 1 ? integerPart.replace(/^0+/, '') || '0' : integerPart;
  // Cap integer part length to 7 digits ($9,999,999.99)
  const cappedInt = normalizedInt.slice(0, 7);
  if (decimalPart !== undefined) {
    return `${cappedInt || '0'}.${decimalPart.slice(0, 2)}`;
  }
  return cappedInt;
}
