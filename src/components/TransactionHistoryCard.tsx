import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Receipt,
  Search,
  X,
} from 'lucide-react';
import type { Transaction } from '../types';
import { formatCurrency, formatTransactionDate } from '../utils/format';

type FilterTab = 'all' | 'sent' | 'received';

interface TransactionHistoryCardProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sent', label: 'Sent' },
  { id: 'received', label: 'Received' },
];

export function TransactionHistoryCard({
  transactions,
  onSelectTransaction,
}: TransactionHistoryCardProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { totalSent, totalReceived } = useMemo(() => {
    let sent = 0;
    let received = 0;
    for (const tx of transactions) {
      if (tx.type === 'sent') {
        sent += tx.amount;
      } else {
        received += tx.amount;
      }
    }
    return { totalSent: sent, totalReceived: received };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (activeFilter === 'sent' && tx.type !== 'sent') return false;
      if (activeFilter === 'received' && tx.type === 'sent') return false;
      if (!q) return true;
      return (
        tx.counterpartyName.toLowerCase().includes(q) ||
        tx.counterpartyHandle.toLowerCase().includes(q) ||
        tx.note.toLowerCase().includes(q) ||
        tx.referenceId.toLowerCase().includes(q)
      );
    });
  }, [transactions, activeFilter, searchQuery]);

  const hasActiveFilters = activeFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <section
      aria-labelledby="history-heading"
      className="fintech-card flex flex-col overflow-hidden rounded-2xl"
    >
      {/* Header */}
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="history-heading"
                className="text-lg font-bold tracking-tight text-[#0A2540]"
              >
                Transaction History
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Live
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
              Real-time feed of your sent and received arena transfers
            </p>
          </div>

          {/* Segmented Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter transactions"
            className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-100/80 p-0.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`cursor-pointer rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    isActive
                      ? 'bg-white text-[#0A2540] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A2540]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Quiet Totals Bar */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipient, @ArenaID, or note..."
              aria-label="Search transactions"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-8 pl-9 text-xs text-[#0A2540] placeholder:text-slate-400 transition-all focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 sm:text-[13px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="tabular-nums-strict flex shrink-0 items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="font-semibold text-emerald-700">
                +{formatCurrency(totalReceived)}
              </span>
            </span>
            <span className="text-slate-300" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span className="font-semibold text-[#0A2540]">
                -{formatCurrency(totalSent)}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Feed Rows */}
      {filteredTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Receipt className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#0A2540]">
            No matching transactions
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            {searchQuery
              ? `We couldn't find any transfers matching "${searchQuery}".`
              : 'There are no transactions in this category yet.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-slate-50"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul
          className="divide-y divide-slate-100"
          aria-live="polite"
          data-testid="transaction-list"
        >
          {filteredTransactions.map((tx) => {
            const isSent = tx.type === 'sent';
            const isDeposit = tx.type === 'deposit';

            return (
              <li
                key={tx.id}
                className={tx.isNew ? 'animate-row-insert' : undefined}
              >
                <button
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3.5 px-5 py-4 text-left transition-colors duration-150 hover:bg-slate-50/90 focus:bg-slate-50 focus:outline-none sm:px-6"
                >
                  {/* Left: Avatar + Direction Badge & Details */}
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="relative shrink-0">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold tracking-tight sm:h-11 sm:w-11 ${tx.avatarTone}`}
                      >
                        {isDeposit ? (
                          <Plus className="h-4.5 w-4.5 stroke-[2.4]" />
                        ) : (
                          tx.counterpartyInitials
                        )}
                      </div>
                      <span
                        className={`absolute -right-0.5 -bottom-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-[1.5px] border-white ${
                          isSent
                            ? 'bg-slate-800 text-white'
                            : isDeposit
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-emerald-600 text-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isSent ? (
                          <ArrowUpRight className="h-2.5 w-2.5 stroke-[2.8]" />
                        ) : isDeposit ? (
                          <Plus className="h-2.5 w-2.5 stroke-[3]" />
                        ) : (
                          <ArrowDownLeft className="h-2.5 w-2.5 stroke-[2.8]" />
                        )}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                        <span className="truncate text-sm font-semibold text-[#0A2540] transition-colors group-hover:text-[#1D4ED8]">
                          {tx.counterpartyName}
                        </span>
                        <span className="hidden truncate text-xs text-slate-400 sm:inline">
                          {tx.counterpartyHandle}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {tx.note ? tx.note : isSent ? 'Instant arena transfer' : 'Received in arena'}
                      </p>

                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="font-medium text-slate-500">
                          {isSent ? 'Sent' : isDeposit ? 'Added' : 'Received'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time
                          dateTime={tx.createdAt}
                          className="tabular-nums-strict"
                        >
                          {formatTransactionDate(tx.createdAt)}
                        </time>
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Completed Badge */}
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`tabular-nums-strict text-sm font-bold tracking-tight sm:text-[15px] ${
                        isSent ? 'text-[#0A2540]' : 'text-emerald-600'
                      }`}
                    >
                      {isSent ? '-' : '+'}
                      {formatCurrency(tx.amount)}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                        aria-hidden="true"
                      />
                      {tx.status}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Subtle Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[11px] text-slate-500 sm:px-6">
        <span className="tabular-nums-strict">
          Showing {filteredTransactions.length} of {transactions.length}{' '}
          {transactions.length === 1 ? 'transaction' : 'transactions'}
        </span>
        <span className="hidden sm:inline">Select any transfer for receipt</span>
      </div>
    </section>
  );
}
