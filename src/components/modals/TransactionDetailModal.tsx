import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Plus, Send } from 'lucide-react';
import type { Transaction } from '../../types';
import { formatCurrency, formatFullTimestamp } from '../../utils/format';
import { ModalShell } from './ModalShell';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSendAgain: (handle: string) => void;
  onCopyText: (text: string, label: string) => void;
}

export function TransactionDetailModal({
  transaction,
  onClose,
  onSendAgain,
  onCopyText,
}: TransactionDetailModalProps) {
  const [copiedRef, setCopiedRef] = useState(false);

  if (!transaction) return null;

  const isSent = transaction.type === 'sent';
  const isDeposit = transaction.type === 'deposit';

  const handleCopy = () => {
    onCopyText(transaction.referenceId, 'Reference ID');
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      titleId="tx-detail-title"
      maxWidthClass="max-w-md"
    >
      <div className="p-6 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full text-base font-bold ${transaction.avatarTone}`}
            >
              {isDeposit ? (
                <Plus className="h-6 w-6 stroke-[2.4]" />
              ) : (
                transaction.counterpartyInitials
              )}
            </div>
            <span
              className={`absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white ${
                isSent
                  ? 'bg-slate-800 text-white'
                  : isDeposit
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-emerald-600 text-white'
              }`}
            >
              {isSent ? (
                <ArrowUpRight className="h-3 w-3 stroke-[2.8]" />
              ) : isDeposit ? (
                <Plus className="h-3 w-3 stroke-[3]" />
              ) : (
                <ArrowDownLeft className="h-3 w-3 stroke-[2.8]" />
              )}
            </span>
          </div>

          <h2
            id="tx-detail-title"
            className="mt-3.5 text-base font-bold text-[#0A2540]"
          >
            {transaction.counterpartyName}
          </h2>
          <p className="text-xs text-slate-500">{transaction.counterpartyHandle}</p>

          <p
            className={`tabular-nums-strict mt-4 text-3xl font-bold tracking-tight ${
              isSent ? 'text-[#0A2540]' : 'text-emerald-600'
            }`}
          >
            {isSent ? '-' : '+'}
            {formatCurrency(transaction.amount)}
          </p>

          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {transaction.status}
          </span>
        </div>

        <dl className="mt-6 space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Type</dt>
            <dd className="font-semibold text-[#0A2540]">
              {isSent ? 'Sent Transfer' : isDeposit ? 'Wallet Top-Up' : 'Received Transfer'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Date &amp; Time</dt>
            <dd className="tabular-nums-strict font-medium text-slate-700">
              {formatFullTimestamp(transaction.createdAt)}
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4">
            <dt className="shrink-0 text-slate-500">Note</dt>
            <dd className="text-right font-medium text-slate-700">
              {transaction.note ? transaction.note : '—'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Fee</dt>
            <dd className="tabular-nums-strict font-semibold text-emerald-700">
              {formatCurrency(transaction.fee)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-2.5">
            <dt className="text-slate-500">Reference ID</dt>
            <dd>
              <button
                type="button"
                onClick={handleCopy}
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
        </dl>

        <div className="mt-6 flex items-center gap-3">
          {!isDeposit && (
            <button
              type="button"
              onClick={() => onSendAgain(transaction.counterpartyHandle)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-slate-50"
            >
              <Send className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>{isSent ? 'Send Again' : 'Send Money'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103254]"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
