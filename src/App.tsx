import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, RotateCcw } from 'lucide-react';
import {
  ARENA_CONTACTS,
  CURRENT_USER,
  INITIAL_BALANCE,
  SAMPLE_BANK_ACCOUNTS,
  createInitialTransactions,
} from './data/mockData';
import type { ToastMessage, Transaction } from './types';
import {
  formatCurrency,
  generateReferenceId,
  resolveRecipientDetails,
  roundCurrency,
} from './utils/format';
import { Navbar } from './components/Navbar';
import { WalletOverviewCard } from './components/WalletOverviewCard';
import {
  TransferFormCard,
  type TransferSubmitPayload,
} from './components/TransferFormCard';
import { TransactionHistoryCard } from './components/TransactionHistoryCard';
import { TransferSuccessModal } from './components/modals/TransferSuccessModal';
import { StripeConnectModal } from './components/modals/StripeConnectModal';
import { AddFundsModal } from './components/modals/AddFundsModal';
import { TransactionDetailModal } from './components/modals/TransactionDetailModal';
import { Toast } from './components/Toast';

const STORAGE_KEY = 'money-transfer-arena-v1';

interface PersistedState {
  balance: number;
  transactions: Transaction[];
  payoutVerified: boolean;
  selectedBankId: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        typeof parsed.balance === 'number' &&
        Number.isFinite(parsed.balance) &&
        Array.isArray(parsed.transactions) &&
        parsed.transactions.length > 0 &&
        typeof parsed.payoutVerified === 'boolean'
      ) {
        return {
          balance: roundCurrency(parsed.balance),
          transactions: parsed.transactions.map((tx) => ({ ...tx, isNew: false })),
          payoutVerified: parsed.payoutVerified,
          selectedBankId:
            typeof parsed.selectedBankId === 'string'
              ? parsed.selectedBankId
              : SAMPLE_BANK_ACCOUNTS[0].id,
        };
      }
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }

  return {
    balance: INITIAL_BALANCE,
    transactions: createInitialTransactions(),
    payoutVerified: false,
    selectedBankId: SAMPLE_BANK_ACCOUNTS[0].id,
  };
}

export function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [balance, setBalance] = useState<number>(initial.balance);
  const [transactions, setTransactions] = useState<Transaction[]>(
    initial.transactions
  );
  const [payoutVerified, setPayoutVerified] = useState<boolean>(
    initial.payoutVerified
  );
  const [selectedBankId, setSelectedBankId] = useState<string>(
    initial.selectedBankId
  );

  const [lastDelta, setLastDelta] = useState<{
    amount: number;
    id: number;
  } | null>(null);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [completedTransfer, setCompletedTransfer] = useState<{
    transaction: Transaction;
    updatedBalance: number;
  } | null>(null);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [prefillRecipient, setPrefillRecipient] = useState<{
    value: string;
    nonce: number;
  } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const balanceRef = useRef<number>(balance);
  balanceRef.current = balance;

  const toastTimerRef = useRef<number | null>(null);
  const deltaTimerRef = useRef<number | null>(null);

  // Persist state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        balance,
        transactions: transactions.map(({ isNew: _isNew, ...rest }) => rest),
        payoutVerified,
        selectedBankId,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [balance, transactions, payoutVerified, selectedBankId]);

  const showToast = useCallback(
    (message: string, variant: ToastMessage['variant'] = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: `${Date.now()}-${Math.random()}`, message, variant });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  const showBalanceDelta = useCallback((delta: number) => {
    if (deltaTimerRef.current !== null) {
      window.clearTimeout(deltaTimerRef.current);
    }
    setLastDelta({ amount: delta, id: Date.now() });
    deltaTimerRef.current = window.setTimeout(() => {
      setLastDelta(null);
    }, 3200);
  }, []);

  const clearNewFlagLater = useCallback((txId: string) => {
    window.setTimeout(() => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === txId ? { ...tx, isNew: false } : tx))
      );
    }, 2600);
  }, []);

  const connectedBank = useMemo(
    () =>
      SAMPLE_BANK_ACCOUNTS.find((b) => b.id === selectedBankId) ??
      SAMPLE_BANK_ACCOUNTS[0],
    [selectedBankId]
  );

  const handleCopyText = useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast(`${label} copied: ${text}`, 'info');
    },
    [showToast]
  );

  const handleSubmitTransfer = useCallback(
    async ({ recipientInput, amount, note }: TransferSubmitPayload) => {
      // Short tactile processing delay
      await new Promise<void>((resolve) => window.setTimeout(resolve, 400));

      const currentBal = balanceRef.current;
      if (amount <= 0 || amount > currentBal) {
        return;
      }

      const recipient = resolveRecipientDetails(recipientInput, ARENA_CONTACTS);
      const nextBalance = roundCurrency(currentBal - amount);
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        referenceId: generateReferenceId(),
        type: 'sent',
        counterpartyName: recipient.name,
        counterpartyHandle: recipient.handle,
        counterpartyInitials: recipient.initials,
        avatarTone: recipient.avatarTone,
        amount: roundCurrency(amount),
        note,
        createdAt: new Date().toISOString(),
        status: 'Completed',
        fee: 0,
        isNew: true,
      };

      setBalance(nextBalance);
      setTransactions((prev) => [newTx, ...prev]);
      showBalanceDelta(-amount);
      setCompletedTransfer({ transaction: newTx, updatedBalance: nextBalance });
      clearNewFlagLater(newTx.id);
    },
    [clearNewFlagLater, showBalanceDelta]
  );

  const handleAddFunds = useCallback(
    (amount: number, sourceLabel: string) => {
      const rounded = roundCurrency(amount);
      const nextBalance = roundCurrency(balanceRef.current + rounded);
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        referenceId: generateReferenceId(),
        type: 'deposit',
        counterpartyName: 'Wallet Top-Up',
        counterpartyHandle: sourceLabel,
        counterpartyInitials: 'WT',
        avatarTone: 'bg-blue-50 text-blue-700 border border-blue-200',
        amount: rounded,
        note: `Added funds via ${sourceLabel}`,
        createdAt: new Date().toISOString(),
        status: 'Completed',
        fee: 0,
        isNew: true,
      };

      setBalance(nextBalance);
      setTransactions((prev) => [newTx, ...prev]);
      showBalanceDelta(rounded);
      clearNewFlagLater(newTx.id);
      showToast(`Added ${formatCurrency(rounded)} to your wallet`, 'success');
    },
    [clearNewFlagLater, showBalanceDelta, showToast]
  );

  const handleTogglePayoutVerified = useCallback(
    (nextState: boolean) => {
      setPayoutVerified(nextState);
      showToast(
        nextState
          ? 'Payouts are now Verified & Ready via Stripe Connect'
          : 'Bank payouts disconnected',
        nextState ? 'success' : 'info'
      );
    },
    [showToast]
  );

  const handleSendAgain = useCallback((handle: string) => {
    setSelectedTransaction(null);
    setPrefillRecipient({ value: handle, nonce: Date.now() });
    if (window.innerWidth < 1024) {
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  }, []);

  const handleSendAnotherFromSuccess = useCallback(() => {
    setCompletedTransfer(null);
    setPrefillRecipient({ value: '', nonce: Date.now() });
  }, []);

  const handleResetDemo = useCallback(() => {
    setBalance(INITIAL_BALANCE);
    setTransactions(createInitialTransactions());
    setPayoutVerified(false);
    setSelectedBankId(SAMPLE_BANK_ACCOUNTS[0].id);
    setLastDelta(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Demo wallet reset to $1,250.00', 'info');
  }, [showToast]);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar
        user={CURRENT_USER}
        payoutVerified={payoutVerified}
        onOpenPayoutModal={() => setIsPayoutModalOpen(true)}
        onCopyArenaId={() => handleCopyText(CURRENT_USER.arenaId, 'Arena ID')}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left Column: Wallet Overview + Main Money Transfer Form */}
          <div className="space-y-6 lg:col-span-5">
            <WalletOverviewCard
              balance={balance}
              lastDelta={lastDelta}
              payoutVerified={payoutVerified}
              connectedBankLast4={connectedBank.last4}
              onOpenAddFunds={() => setIsAddFundsOpen(true)}
              onOpenPayoutModal={() => setIsPayoutModalOpen(true)}
            />

            <TransferFormCard
              balance={balance}
              currentUserArenaId={CURRENT_USER.arenaId}
              currentUserEmail={CURRENT_USER.email}
              contacts={ARENA_CONTACTS}
              prefillRecipient={prefillRecipient}
              onSubmitTransfer={handleSubmitTransfer}
              onOpenAddFunds={() => setIsAddFundsOpen(true)}
            />
          </div>

          {/* Right Column: Live Transaction History Feed */}
          <div className="lg:col-span-7">
            <TransactionHistoryCard
              transactions={transactions}
              onSelectTransaction={setSelectedTransaction}
            />
          </div>
        </div>
      </main>

      {/* Quiet Trust Footer */}
      <footer className="mt-auto border-t border-slate-200/70 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-400 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>
              Money Transfer · Instant Arena P2P · Payouts powered by Stripe
              Connect
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex cursor-pointer items-center gap-1 text-slate-400 transition-colors hover:text-[#0A2540]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset demo</span>
          </button>
        </div>
      </footer>

      {/* Modals */}
      <TransferSuccessModal
        transaction={completedTransfer?.transaction ?? null}
        updatedBalance={completedTransfer?.updatedBalance ?? balance}
        onClose={() => setCompletedTransfer(null)}
        onSendAnother={handleSendAnotherFromSuccess}
        onCopyText={handleCopyText}
      />

      <StripeConnectModal
        isOpen={isPayoutModalOpen}
        payoutVerified={payoutVerified}
        selectedBankId={selectedBankId}
        userArenaId={CURRENT_USER.arenaId}
        onSelectBank={setSelectedBankId}
        onToggleVerified={handleTogglePayoutVerified}
        onClose={() => setIsPayoutModalOpen(false)}
      />

      <AddFundsModal
        isOpen={isAddFundsOpen}
        currentBalance={balance}
        payoutVerified={payoutVerified}
        connectedBank={connectedBank}
        onAddFunds={handleAddFunds}
        onClose={() => setIsAddFundsOpen(false)}
      />

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onSendAgain={handleSendAgain}
        onCopyText={handleCopyText}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default App;
