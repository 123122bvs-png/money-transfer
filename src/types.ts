export type TransactionType = 'sent' | 'received' | 'deposit';

export type TransactionStatus = 'Completed';

export interface UserProfile {
  name: string;
  arenaId: string;
  email: string;
  initials: string;
}

export interface ArenaContact {
  id: string;
  name: string;
  firstName: string;
  arenaId: string;
  email: string;
  initials: string;
  avatarTone: string;
  online?: boolean;
}

export interface Transaction {
  id: string;
  referenceId: string;
  type: TransactionType;
  counterpartyName: string;
  counterpartyHandle: string;
  counterpartyInitials: string;
  avatarTone: string;
  amount: number;
  note: string;
  createdAt: string; // ISO timestamp
  status: TransactionStatus;
  fee: number;
  isNew?: boolean;
}

export interface BankAccountOption {
  id: string;
  institution: string;
  accountType: string;
  last4: string;
  routingLast4: string;
  payoutSpeed: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant?: 'success' | 'info' | 'neutral';
}
