import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CreditCard, Landmark, Loader2, Plus } from 'lucide-react';
import type { BankAccountOption } from '../../types';
import { QUICK_DEPOSIT_AMOUNTS } from '../../data/mockData';
import { formatCurrency, roundCurrency, sanitizeAmountInput } from '../../utils/format';
import { ModalShell } from './ModalShell';

interface AddFundsModalProps {
  isOpen: boolean;
  currentBalance: number;
  payoutVerified: boolean;
  connectedBank: BankAccountOption;
  onAddFunds: (amount: number, sourceLabel: string) => void;
  onClose: () => void;
}

const MAX_DEPOSIT = 10000;

export function AddFundsModal({
  isOpen,
  currentBalance,
  payoutVerified,
  connectedBank,
  onAddFunds,
  onClose,
}: AddFundsModalProps) {
  const [amountRaw, setAmountRaw] = useState('100');
  const [source, setSource] = useState<'card' | 'bank'>('card');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setIsProcessing(false);
      setAmountRaw('100');
      setSource(payoutVerified ? 'bank' : 'card');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen, payoutVerified]);

  const parsedAmount = useMemo(() => {
    if (!amountRaw.trim()) return 0;
    const n = Number.parseFloat(amountRaw);
    return Number.isFinite(n) ? roundCurrency(n) : 0;
  }, [amountRaw]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    if (parsedAmount <= 0) {
      setError('Enter an amount greater than $0.00.');
      return;
    }
    if (parsedAmount > MAX_DEPOSIT) {
      setError(`Single top-up limit is ${formatCurrency(MAX_DEPOSIT)}.`);
      return;
    }

    const sourceLabel =
      source === 'bank' && payoutVerified
        ? `${connectedBank.institution} •••• ${connectedBank.last4}`
        : 'Debit Card •••• 9014';

    setError(null);
    setIsProcessing(true);
    window.setTimeout(() => {
      onAddFunds(parsedAmount, sourceLabel);
      setIsProcessing(false);
      onClose();
    }, 350);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="add-funds-title"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-7">
        <div className="pr-6">
          <h2
            id="add-funds-title"
            className="text-lg font-bold tracking-tight text-[#0A2540]"
          >
            Add Funds to Wallet
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
            Top up your arena balance instantaneously with zero fees
          </p>
        </div>

        {/* Amount Input */}
        <div className="mt-5">
          <label
            htmlFor="deposit-amount-input"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Deposit Amount ($ USD)
          </label>
          <div
            className={`flex items-center rounded-xl border transition-all focus-within:bg-white focus-within:ring-2 ${
              error
                ? 'border-red-300 bg-red-50/40 focus-within:border-red-500 focus-within:ring-red-500/20'
                : 'border-slate-200 bg-slate-50/60 focus-within:border-[#1D4ED8] focus-within:ring-[#1D4ED8]/15'
            }`}
          >
            <span className="pl-3.5 text-xl font-semibold text-[#0A2540]">$</span>
            <input
              ref={inputRef}
              id="deposit-amount-input"
              type="text"
              inputMode="decimal"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(sanitizeAmountInput(e.target.value));
                if (error) setError(null);
              }}
              placeholder="0.00"
              className="tabular-nums-strict w-full bg-transparent py-2.5 pr-3 pl-1.5 text-2xl font-bold tracking-tight text-[#0A2540] placeholder:text-slate-300 focus:outline-none"
            />
            <span className="mr-3 rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              USD
            </span>
          </div>

          {/* Preset Pills */}
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {QUICK_DEPOSIT_AMOUNTS.map((preset) => {
              const isActive = parsedAmount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountRaw(String(preset));
                    if (error) setError(null);
                  }}
                  className={`tabular-nums-strict cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${
                    isActive
                      ? 'border-[#0A2540] bg-[#0A2540] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  ${preset}
                </button>
              );
            })}
          </div>

          {error && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        {/* Funding Source */}
        <div className="mt-5">
          <span className="mb-2 block text-xs font-semibold text-slate-700">
            Funding Source
          </span>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setSource('card')}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                source === 'card'
                  ? 'border-[#1D4ED8] bg-blue-50/50 ring-1 ring-[#1D4ED8]/20'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A2540] text-white">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0A2540]">
                    Debit Card •••• 9014
                  </p>
                  <p className="text-[11px] text-slate-500">Instant · $0.00 fee</p>
                </div>
              </div>
              {source === 'card' && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}
            </button>

            {payoutVerified && (
              <button
                type="button"
                onClick={() => setSource('bank')}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                  source === 'bank'
                    ? 'border-[#1D4ED8] bg-blue-50/50 ring-1 ring-[#1D4ED8]/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                    <Landmark className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#0A2540]">
                      {connectedBank.institution} •••• {connectedBank.last4}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Verified via Stripe Connect · $0.00 fee
                    </p>
                  </div>
                </div>
                {source === 'bank' && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Balance Preview */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs">
          <span className="text-slate-600">New Wallet Balance</span>
          <span className="tabular-nums-strict text-sm font-bold text-[#0A2540]">
            {formatCurrency(
              currentBalance + (parsedAmount > 0 && parsedAmount <= MAX_DEPOSIT ? parsedAmount : 0)
            )}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isProcessing}
            className="inline-flex flex-[1.4] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103254] disabled:opacity-70"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>
                  Add {parsedAmount > 0 ? formatCurrency(parsedAmount) : 'Funds'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
