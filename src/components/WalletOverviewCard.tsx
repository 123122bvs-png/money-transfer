import { CheckCircle2, Plus, ShieldCheck, Wallet } from 'lucide-react';
import { AnimatedBalance } from './AnimatedBalance';
import { formatCurrency } from '../utils/format';

interface WalletOverviewCardProps {
  balance: number;
  lastDelta: { amount: number; id: number } | null;
  payoutVerified: boolean;
  connectedBankLast4: string;
  onOpenAddFunds: () => void;
  onOpenPayoutModal: () => void;
}

export function WalletOverviewCard({
  balance,
  lastDelta,
  payoutVerified,
  connectedBankLast4,
  onOpenAddFunds,
  onOpenPayoutModal,
}: WalletOverviewCardProps) {
  return (
    <section
      aria-label="Wallet Overview"
      className="wallet-vault-surface relative overflow-hidden rounded-2xl p-6 text-white sm:p-7"
    >
      {/* Subtle architectural grid texture */}
      <div
        className="wallet-grid-overlay pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* Top label & currency badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-blue-100/85">
            <Wallet className="h-4 w-4 text-blue-300" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wider uppercase">
              Available Balance
            </span>
          </div>

          <div className="flex items-center gap-2">
            {lastDelta !== null && lastDelta.amount !== 0 && (
              <span
                key={lastDelta.id}
                className={`animate-toast tabular-nums-strict inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  lastDelta.amount > 0
                    ? 'bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/30'
                    : 'bg-blue-400/20 text-blue-100 ring-1 ring-blue-300/25'
                }`}
              >
                {lastDelta.amount > 0 ? '+' : '-'}
                {formatCurrency(Math.abs(lastDelta.amount))}
              </span>
            )}
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-100">
              USD
            </span>
          </div>
        </div>

        {/* Balance Display & Add Funds CTA */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p
              className="text-4xl font-bold leading-none text-white sm:text-[42px]"
              data-testid="wallet-balance"
            >
              <AnimatedBalance value={balance} />
            </p>
            <p className="mt-2 text-xs text-blue-100/75">
              Ready for instant arena transfers
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddFunds}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0A2540] shadow-sm transition-all duration-150 hover:bg-blue-50 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A2540]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Add Funds</span>
          </button>
        </div>

        {/* Hairline Divider & Subtle Status Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-4 text-xs">
          <button
            type="button"
            onClick={onOpenPayoutModal}
            className="group inline-flex cursor-pointer items-center gap-1.5 text-left transition-opacity hover:opacity-95 focus:outline-none"
          >
            {payoutVerified ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-medium text-emerald-200">
                  Verified &amp; Ready
                </span>
                <span className="text-blue-200/60">· •••• {connectedBankLast4}</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                <span className="text-blue-100/80 group-hover:text-white group-hover:underline">
                  Bank payouts not connected
                </span>
              </>
            )}
          </button>

          <span className="inline-flex items-center gap-1 text-blue-100/70">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-300/90" aria-hidden="true" />
            <span>$0.00 P2P fee</span>
          </span>
        </div>
      </div>
    </section>
  );
}
