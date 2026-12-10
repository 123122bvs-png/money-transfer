import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { BankAccountOption } from '../../types';
import { SAMPLE_BANK_ACCOUNTS } from '../../data/mockData';
import { ModalShell } from './ModalShell';

interface StripeConnectModalProps {
  isOpen: boolean;
  payoutVerified: boolean;
  selectedBankId: string;
  userArenaId: string;
  onSelectBank: (bankId: string) => void;
  onToggleVerified: (nextState: boolean) => void;
  onClose: () => void;
}

export function StripeConnectModal({
  isOpen,
  payoutVerified,
  selectedBankId,
  userArenaId,
  onSelectBank,
  onToggleVerified,
  onClose,
}: StripeConnectModalProps) {
  const [isVerifying, setIsVerifying] = useState(false);

  const selectedBank: BankAccountOption =
    SAMPLE_BANK_ACCOUNTS.find((b) => b.id === selectedBankId) ??
    SAMPLE_BANK_ACCOUNTS[0];

  const handleCompleteOnboarding = () => {
    if (isVerifying) return;
    setIsVerifying(true);
    window.setTimeout(() => {
      setIsVerifying(false);
      onToggleVerified(true);
    }, 450);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="stripe-connect-title"
      maxWidthClass="max-w-lg"
      hideCloseButton
    >
      {/* Top Dark-Blue Stripe Connect Header */}
      <div className="wallet-vault-surface relative overflow-hidden px-6 py-5 text-white">
        <div
          className="wallet-grid-overlay pointer-events-none absolute inset-0 opacity-40"
          aria-hidden="true"
        />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-100">
              <span className="font-bold tracking-tight text-white">stripe</span>
              <span className="text-blue-200/80">Connect</span>
            </div>
            <h2
              id="stripe-connect-title"
              className="mt-2.5 text-lg font-bold tracking-tight text-white sm:text-xl"
            >
              Connect Bank &amp; Setup Payouts
            </h2>
            <p className="mt-1 text-xs text-blue-100/80">
              Payout onboarding for{' '}
              <span className="font-semibold text-white">{userArenaId}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payout setup modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-blue-100 transition-colors hover:bg-white/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-5 p-6">
        <p className="text-xs leading-relaxed text-slate-600 sm:text-[13.5px]">
          Payouts are powered by{' '}
          <span className="font-semibold text-[#0A2540]">Stripe Connect</span>.
          Connect your bank account to transfer funds from your Money Transfer
          wallet directly to your checking account with automated compliance and
          bank-grade security.
        </p>

        {/* Three Clean Trust Highlights */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
            <ShieldCheck className="mx-auto h-4 w-4 text-[#1D4ED8]" />
            <p className="mt-1.5 text-[11px] font-semibold text-[#0A2540]">
              KYC Verified
            </p>
            <p className="text-[10px] text-slate-500">Automated check</p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
            <Lock className="mx-auto h-4 w-4 text-[#1D4ED8]" />
            <p className="mt-1.5 text-[11px] font-semibold text-[#0A2540]">
              256-bit TLS
            </p>
            <p className="text-[10px] text-slate-500">Encrypted link</p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
            <Zap className="mx-auto h-4 w-4 text-[#1D4ED8]" />
            <p className="mt-1.5 text-[11px] font-semibold text-[#0A2540]">
              Fast Payouts
            </p>
            <p className="text-[10px] text-slate-500">Direct ACH</p>
          </div>
        </div>

        {/* Select Payout Account */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-slate-700">
            Destination Bank Account (Demo)
          </span>
          <div className="space-y-2">
            {SAMPLE_BANK_ACCOUNTS.map((bank) => {
              const isSelected = bank.id === selectedBank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => onSelectBank(bank.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#1D4ED8] bg-blue-50/50 ring-1 ring-[#1D4ED8]/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-[#0A2540] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Landmark className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0A2540] sm:text-[13px]">
                        {bank.institution}{' '}
                        <span className="tabular-nums-strict font-normal text-slate-500">
                          •••• {bank.last4}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {bank.accountType} · {bank.payoutSpeed}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Payout Status Toggle */}
        <div
          className={`flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors duration-200 ${
            payoutVerified
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-slate-200 bg-slate-50/80'
          }`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#0A2540] sm:text-sm">
                Payout Status
              </span>
              {payoutVerified ? (
                <span
                  data-testid="payout-status-badge"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Verified &amp; Ready
                </span>
              ) : (
                <span
                  data-testid="payout-status-badge"
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Not Connected
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {payoutVerified
                ? `Active via Stripe Connect · ${selectedBank.institution} •••• ${selectedBank.last4}`
                : 'Toggle to simulate completed Stripe Connect verification.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={payoutVerified}
            aria-label="Toggle payout status to Verified & Ready"
            onClick={() => onToggleVerified(!payoutVerified)}
            disabled={isVerifying}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
              payoutVerified ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                payoutVerified ? 'translate-x-[23px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse items-center justify-between gap-2.5 pt-1 sm:flex-row">
          <p className="text-[11px] text-slate-400">
            Simulated Stripe Connect flow for demo
          </p>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            {payoutVerified ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103254] sm:w-auto"
              >
                Done
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:flex-initial"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteOnboarding}
                  disabled={isVerifying}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#103254] disabled:opacity-70 sm:flex-initial"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify &amp; Ready</span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
