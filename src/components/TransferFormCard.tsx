import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  AtSign,
  Check,
  Loader2,
  MessageSquare,
  X,
  Zap,
} from 'lucide-react';
import type { ArenaContact } from '../types';
import { QUICK_TRANSFER_AMOUNTS } from '../data/mockData';
import {
  formatCurrency,
  isValidRecipient,
  roundCurrency,
  sanitizeAmountInput,
} from '../utils/format';

export interface TransferSubmitPayload {
  recipientInput: string;
  amount: number;
  note: string;
}

interface TransferFormCardProps {
  balance: number;
  currentUserArenaId: string;
  currentUserEmail: string;
  contacts: ArenaContact[];
  prefillRecipient: { value: string; nonce: number } | null;
  onSubmitTransfer: (payload: TransferSubmitPayload) => Promise<void> | void;
  onOpenAddFunds: () => void;
}

export function TransferFormCard({
  balance,
  currentUserArenaId,
  currentUserEmail,
  contacts,
  prefillRecipient,
  onSubmitTransfer,
  onOpenAddFunds,
}: TransferFormCardProps) {
  const [recipient, setRecipient] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<{
    field: 'recipient' | 'amount' | 'balance';
    message: string;
  } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const recipientInputRef = useRef<HTMLInputElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);

  // Handle "Send Again" or external recipient prefill
  useEffect(() => {
    if (!prefillRecipient) return;
    setRecipient(prefillRecipient.value);
    setError(null);
    setShowSuggestions(false);
    window.setTimeout(() => {
      if (prefillRecipient.value) {
        amountInputRef.current?.focus();
      } else {
        recipientInputRef.current?.focus();
      }
    }, 60);
  }, [prefillRecipient]);

  const parsedAmount = useMemo(() => {
    if (!amountRaw.trim()) return 0;
    const n = Number.parseFloat(amountRaw);
    return Number.isFinite(n) ? roundCurrency(n) : 0;
  }, [amountRaw]);

  const selectedContact = useMemo(() => {
    const lower = recipient.trim().toLowerCase();
    if (!lower) return undefined;
    return contacts.find(
      (c) => c.arenaId.toLowerCase() === lower || c.email.toLowerCase() === lower
    );
  }, [recipient, contacts]);

  const filteredSuggestions = useMemo(() => {
    const q = recipient.trim().toLowerCase();
    if (!q || selectedContact) return [];
    return contacts.filter(
      (c) =>
        c.arenaId.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [recipient, contacts, selectedContact]);

  const exceedsBalance = parsedAmount > balance;
  const remainingBalance = roundCurrency(balance - parsedAmount);

  // Automatically clear stale insufficient-balance error after user adds funds
  useEffect(() => {
    if (error?.field === 'balance' && parsedAmount <= balance) {
      setError(null);
    }
  }, [balance, parsedAmount, error?.field]);

  const handleSelectContact = (contact: ArenaContact) => {
    setRecipient(contact.arenaId);
    setShowSuggestions(false);
    if (error?.field === 'recipient') {
      setError(null);
    }
    amountInputRef.current?.focus();
  };

  const handleAmountChange = (value: string) => {
    const sanitized = sanitizeAmountInput(value);
    setAmountRaw(sanitized);
    if (error?.field === 'amount' || error?.field === 'balance') {
      setError(null);
    }
  };

  const handleQuickAmount = (preset: number) => {
    setAmountRaw(String(preset));
    if (error?.field === 'amount' || error?.field === 'balance') {
      setError(null);
    }
  };

  const triggerError = (field: 'recipient' | 'amount' | 'balance', message: string) => {
    setError({ field, message });
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedRecipient = recipient.trim();
    if (!trimmedRecipient) {
      triggerError('recipient', "Please enter a recipient's Arena ID or email address.");
      recipientInputRef.current?.focus();
      return;
    }

    if (!isValidRecipient(trimmedRecipient)) {
      triggerError(
        'recipient',
        'Enter a valid Arena ID (e.g., @SarahChen) or email address.'
      );
      recipientInputRef.current?.focus();
      return;
    }

    if (
      trimmedRecipient.toLowerCase() === currentUserArenaId.toLowerCase() ||
      trimmedRecipient.toLowerCase() === currentUserEmail.toLowerCase()
    ) {
      triggerError('recipient', 'You cannot send a transfer to your own Arena account.');
      recipientInputRef.current?.focus();
      return;
    }

    if (!amountRaw.trim() || parsedAmount <= 0) {
      triggerError('amount', 'Please enter a transfer amount greater than $0.00.');
      amountInputRef.current?.focus();
      return;
    }

    if (parsedAmount > balance) {
      triggerError(
        'balance',
        `Insufficient balance. Your available balance is ${formatCurrency(balance)}.`
      );
      amountInputRef.current?.focus();
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await onSubmitTransfer({
        recipientInput: trimmedRecipient,
        amount: parsedAmount,
        note: note.trim(),
      });
      setRecipient('');
      setAmountRaw('');
      setNote('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeBalanceError =
    error?.field === 'balance' || (exceedsBalance && amountRaw.trim().length > 0);

  return (
    <section
      aria-labelledby="transfer-form-heading"
      className="fintech-card rounded-2xl p-6 sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="transfer-form-heading"
            className="text-lg font-bold tracking-tight text-[#0A2540]"
          >
            Send Money
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
            Instant peer-to-peer transfer in the arena
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] ring-1 ring-blue-200/70">
          <Zap className="h-3 w-3" aria-hidden="true" />
          Instant
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {/* Quick-Select Recent Arena Friends */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Recent Arena Friends
            </span>
            {selectedContact && (
              <span className="text-xs font-medium text-[#1D4ED8]">
                {selectedContact.name}
              </span>
            )}
          </div>

          <div
            className="no-scrollbar -mx-1.5 flex items-start gap-2 overflow-x-auto px-1.5 py-1.5 sm:justify-between"
            role="group"
            aria-label="Quick-select recent arena friends"
          >
            {contacts.map((contact) => {
              const isSelected = selectedContact?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => handleSelectContact(contact)}
                  className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-1 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                  aria-pressed={isSelected}
                  title={`${contact.name} (${contact.arenaId})`}
                >
                  <span
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold tracking-tight transition-all duration-150 ${
                      contact.avatarTone
                    } ${
                      isSelected
                        ? 'scale-105 ring-2 ring-[#1D4ED8] ring-offset-2 ring-offset-white shadow-sm'
                        : 'ring-1 ring-black/5 group-hover:scale-[1.04] group-hover:ring-slate-300'
                    }`}
                  >
                    {contact.initials}
                    {isSelected ? (
                      <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full border-[1.5px] border-white bg-[#1D4ED8] text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    ) : contact.online ? (
                      <span
                        className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-[1.5px] border-white bg-emerald-500"
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                  <span
                    className={`max-w-[56px] truncate text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'font-semibold text-[#0A2540]'
                        : 'text-slate-600 group-hover:text-[#0A2540]'
                    }`}
                  >
                    {contact.firstName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipient Input Field */}
        <div className="relative">
          <label
            htmlFor="recipient-input"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Recipient&apos;s Arena ID or Email
          </label>
          <div className="relative">
            <AtSign
              className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 transition-colors ${
                error?.field === 'recipient'
                  ? 'text-red-500'
                  : selectedContact
                    ? 'text-[#1D4ED8]'
                    : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <input
              ref={recipientInputRef}
              id="recipient-input"
              type="text"
              autoComplete="off"
              value={recipient}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 140)}
              onChange={(e) => {
                setRecipient(e.target.value);
                setShowSuggestions(true);
                if (error?.field === 'recipient') setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setShowSuggestions(false);
              }}
              placeholder="@ArenaID or friend@email.com"
              aria-invalid={error?.field === 'recipient'}
              className={`w-full rounded-xl border bg-slate-50/60 py-2.5 pr-9 pl-10 text-sm font-medium text-[#0A2540] placeholder:font-normal placeholder:text-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                error?.field === 'recipient'
                  ? 'border-red-300 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
              }`}
            />
            {recipient && (
              <button
                type="button"
                onClick={() => {
                  setRecipient('');
                  if (error?.field === 'recipient') setError(null);
                  recipientInputRef.current?.focus();
                }}
                aria-label="Clear recipient"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Matching arena friends"
              className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg shadow-[#0A2540]/10"
            >
              {filteredSuggestions.map((contact) => (
                <li key={contact.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectContact(contact);
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${contact.avatarTone}`}
                    >
                      {contact.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[#0A2540]">
                        {contact.name}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {contact.arenaId} · {contact.email}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {error?.field === 'recipient' && (
            <p
              key={`rec-err-${shakeKey}`}
              className="animate-shake mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              role="alert"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error.message}</span>
            </p>
          )}
        </div>

        {/* Amount ($ USD) Input + Quick Amount Pills */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="amount-input"
              className="text-xs font-semibold text-slate-700"
            >
              Amount ($ USD)
            </label>
            <span className="tabular-nums-strict text-xs text-slate-500">
              Available:{' '}
              <span className="font-semibold text-slate-700">
                {formatCurrency(balance)}
              </span>
            </span>
          </div>

          <div
            className={`relative flex items-center rounded-xl border transition-all focus-within:bg-white focus-within:ring-2 ${
              error?.field === 'amount' || activeBalanceError
                ? 'border-red-300 bg-red-50/40 focus-within:border-red-500 focus-within:ring-red-500/20'
                : 'border-slate-200 bg-slate-50/60 focus-within:border-[#1D4ED8] focus-within:ring-[#1D4ED8]/15'
            }`}
          >
            <span
              className={`pl-3.5 text-xl font-semibold select-none ${
                amountRaw ? 'text-[#0A2540]' : 'text-slate-400'
              }`}
              aria-hidden="true"
            >
              $
            </span>
            <input
              ref={amountInputRef}
              id="amount-input"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amountRaw}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0.00"
              aria-invalid={error?.field === 'amount' || activeBalanceError}
              className="tabular-nums-strict w-full bg-transparent py-2.5 pr-3 pl-1.5 text-2xl font-bold tracking-tight text-[#0A2540] placeholder:text-slate-300 focus:outline-none"
            />
            <span className="mr-3 shrink-0 rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600">
              USD
            </span>
          </div>

          {/* Quick Amount Buttons */}
          <div
            className="mt-2.5 grid grid-cols-4 gap-2"
            role="group"
            aria-label="Quick transfer amounts"
          >
            {QUICK_TRANSFER_AMOUNTS.map((preset) => {
              const isActive = parsedAmount === preset && amountRaw.trim() !== '';
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleQuickAmount(preset)}
                  aria-pressed={isActive}
                  className={`tabular-nums-strict cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 sm:text-[13px] ${
                    isActive
                      ? 'border-[#0A2540] bg-[#0A2540] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0A2540]'
                  }`}
                >
                  ${preset}
                </button>
              );
            })}
          </div>

          {error?.field === 'amount' && (
            <p
              key={`amt-err-${shakeKey}`}
              className="animate-shake mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600"
              role="alert"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error.message}</span>
            </p>
          )}

          {activeBalanceError && (
            <div
              key={`bal-err-${shakeKey}`}
              role="alert"
              className="animate-shake mt-2 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              <span className="flex items-center gap-1.5 font-medium">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                <span>
                  Insufficient balance ({formatCurrency(balance)} available).
                </span>
              </span>
              <button
                type="button"
                onClick={onOpenAddFunds}
                className="shrink-0 cursor-pointer font-semibold text-red-800 underline underline-offset-2 hover:text-red-950"
              >
                Add Funds
              </button>
            </div>
          )}
        </div>

        {/* Optional Message / Note Field */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="note-input"
              className="text-xs font-semibold text-slate-700"
            >
              Message / Note{' '}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            {note.length > 0 && (
              <span className="tabular-nums-strict text-[11px] text-slate-400">
                {note.length}/120
              </span>
            )}
          </div>
          <div className="relative">
            <MessageSquare
              className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="note-input"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's this for? (e.g., Match split, coffee)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-10 text-sm text-[#0A2540] placeholder:text-slate-400 transition-all focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
        </div>

        {/* Quiet Summary Line */}
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs">
          <span className="text-slate-500">
            Transfer fee:{' '}
            <span className="font-semibold text-emerald-700">$0.00</span>
          </span>
          <span className="tabular-nums-strict text-slate-500">
            {parsedAmount > 0 && !exceedsBalance ? (
              <>
                Balance after:{' '}
                <span className="font-semibold text-[#0A2540]">
                  {formatCurrency(remainingBalance)}
                </span>
              </>
            ) : (
              <span>Arrives in seconds</span>
            )}
          </span>
        </div>

        {/* Primary Send Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#0A2540]/15 transition-all duration-150 hover:bg-[#103254] hover:shadow-lg hover:shadow-[#0A2540]/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sending Transfer...</span>
            </>
          ) : (
            <>
              <span>Send Money Now</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>
    </section>
  );
}
