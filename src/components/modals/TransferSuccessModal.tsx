import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Transaction } from '../../types';
import { formatCurrency, formatFullTimestamp } from '../../utils/format';
import { ModalShell } from './ModalShell';

interface TransferSuccessModalProps {
  transaction: Transaction | null;
  updatedBalance: number;
  onClose: () => void;
  onSendAnother: () => void;
  onCopyText: (text: string, label: string) => void;
}

export function TransferSuccessModal({
  transaction,
  updatedBalance,
  onClose,
  onSendAnother,
  onCopyText,
}: TransferSuccessModalProps) {
  const [copiedRef, setCopiedRef] = useState(false);

  if (!transaction) return null;

  const handleCopyRef = () => {
    onCopyText(transaction.referenceId, 'Reference ID');
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      titleId="transfer-success-title"
      maxWidthClass="max-w-md"
    >
      <div className="p-6 sm:p-7">
        {/* Animated Success Check */}
        <div className="flex flex-col items-center text-center">
          <div className="animate-check-pop flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/70">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 13L9.5 17.5L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check-draw"
                />
              </svg>
            </div>
          </div>

          <h2
            id="transfer-success-title"
            className="mt-4 text-lg font-bold tracking-tight text-[#0A2540]"
          >
            Transfer Sent!
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Delivered instantly to{' '}
            <span className="font-semibold text-[#0A2540]">
              {transaction.counterpartyName}
            </span>
          </p>

          <p className="tabular-nums-strict mt-4 text-4xl font-bold tracking-tight text-[#0A2540]">
            {formatCurrency(transaction.amount)}
          </p>

          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Completed
          </span>
        </div>

        {/* Receipt Breakdown */}
        <dl className="mt-6 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Recipient</dt>
            <dd className="flex items-center gap-2 font-semibold text-[#0A2540]">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold ${transaction.avatarTone}`}
              >
                {transaction.counterpartyInitials}
              </span>
              <span>{transaction.counterpartyHandle}</span>
            </dd>
          </div>

          {transaction.note && (
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-slate-500">Note</dt>
              <dd className="max-w-[220px] truncate text-right font-medium text-slate-700">
                &ldquo;{transaction.note}&rdquo;
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Date &amp; Time</dt>
            <dd className="tabular-nums-strict font-medium text-slate-700">
              {formatFullTimestamp(transaction.createdAt)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Transfer Fee</dt>
            <dd className="tabular-nums-strict font-semibold text-emerald-700">
              $0.00
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Reference ID</dt>
            <dd>
              <button
                type="button"
                onClick={handleCopyRef}
                className="tabular-nums-strict inline-flex cursor-pointer items-center gap-1 font-mono text-xs font-medium text-slate-700 hover:text-[#1D4ED8]"
              >
                <span>{transaction.referenceId}</span>
                {copiedRef ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3 text-slate-400" />
                )}
              </button>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-2.5">
            <dt className="font-medium text-slate-600">New Wallet Balance</dt>
            <dd className="tabular-nums-strict text-sm font-bold text-[#0A2540]">
              {formatCurrency(updatedBalance)}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onSendAnother}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            Send Another
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103254] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            Done
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
