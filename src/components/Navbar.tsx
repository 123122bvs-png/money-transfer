import { useState } from 'react';
import { Check, CheckCircle2, Copy, Landmark } from 'lucide-react';
import type { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  payoutVerified: boolean;
  onOpenPayoutModal: () => void;
  onCopyArenaId: () => void;
}

export function Navbar({
  user,
  payoutVerified,
  onOpenPayoutModal,
  onCopyArenaId,
}: NavbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyArenaId();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/85 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Title */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 sm:gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A2540] text-white shadow-sm shadow-[#0A2540]/20 transition-transform duration-200 group-hover:scale-[1.03] sm:h-9 sm:w-9">
            <svg
              className="h-4.5 w-4.5 sm:h-5 sm:w-5"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 8.5H18.5M18.5 8.5L14.75 4.75M18.5 8.5L14.75 12.25"
                stroke="#FFFFFF"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M19 15.5H5.5M5.5 15.5L9.25 11.75M5.5 15.5L9.25 19.25"
                stroke="#93C5FD"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[14px] font-bold tracking-tight text-[#0A2540] sm:text-[16px]">
              Money Transfer
            </span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-slate-500 sm:block">
              Arena P2P Payments
            </span>
          </div>
        </a>

        {/* Right Actions: Payouts Button & Current User Arena ID Badge */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenPayoutModal}
            className={
              payoutVerified
                ? 'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition-all duration-150 hover:border-emerald-300 hover:bg-emerald-100/80 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:px-3.5 sm:py-2 sm:text-[13px]'
                : 'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-300/90 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0A2540] shadow-xs transition-all duration-150 hover:border-[#0A2540]/40 hover:bg-slate-50 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 sm:px-3.5 sm:py-2 sm:text-[13px]'
            }
            aria-label={
              payoutVerified
                ? 'Payout status: Verified & Ready. Click to manage Stripe Connect'
                : 'Connect Bank / Setup Payouts'
            }
          >
            {payoutVerified ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Verified &amp; Ready</span>
                <span className="sm:hidden">Verified</span>
              </>
            ) : (
              <>
                <Landmark className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] sm:h-4 sm:w-4" />
                <span className="hidden md:inline">Connect Bank / Setup Payouts</span>
                <span className="hidden sm:inline md:hidden">Setup Payouts</span>
                <span className="sm:hidden">Payouts</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title={`Copy Arena ID (${user.arenaId})`}
            className="group inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/90 py-1 pr-2.5 pl-1 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 sm:gap-2 sm:pr-3"
          >
            <span className="relative flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#0A2540] text-[10px] font-bold text-white ring-1 ring-white sm:h-7 sm:w-7 sm:text-[11px]">
              {user.initials}
              <span
                className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full border-[1.5px] border-white bg-emerald-500 sm:h-2.5 sm:w-2.5"
                aria-hidden="true"
              />
            </span>
            <span className="truncate text-[11.5px] font-semibold text-[#0A2540] sm:text-[13px]">
              {user.arenaId}
            </span>
            {copied ? (
              <Check className="hidden h-3.5 w-3.5 shrink-0 text-emerald-600 sm:block" />
            ) : (
              <Copy className="hidden h-3 w-3 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600 sm:block" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
