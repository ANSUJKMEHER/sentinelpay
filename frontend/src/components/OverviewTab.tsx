import React from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Dispute, SystemStats, Transaction } from '../types';
import { ClaimsQueueCard } from './ClaimsQueueCard';
import { TopologyCard } from './TopologyCard';

interface OverviewTabProps {
  stats: SystemStats | null;
  disputes: Dispute[];
  transactions: Transaction[];
  isChainIntact?: boolean;
  onNavigate: (tab: string) => void;
  onRunQuickDemo: (type: 'auto' | 'high_val' | 'adversarial') => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  stats,
  disputes,
  transactions,
  isChainIntact = true,
  onNavigate,
  onRunQuickDemo,
}) => {
  const settledVolume = transactions.reduce((acc, t) => acc + t.amount, 0);
  const refundVolume = stats?.financial.total_refund_volume ?? 0;

  return (
    <div className="space-y-6 py-6">
      {/* 1. Unified Financial KPI Strip */}
      <div className="bg-white border border-[#e3e8ee] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#e3e8ee]">
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-[#697386]">Total Disputes</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-[#0a2540] tabular-nums">
              {stats?.disputes.total ?? 0}
            </span>
            <span className="text-xs text-[#425466] font-mono tabular-nums">
              {stats?.disputes.resolved_refunded ?? 0} settled
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#697386]">
            {stats?.disputes.resolved_rejected ?? 0} rejected by policy
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-[#697386]">Refund Volume</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-[#0a2540] tabular-nums">
              ₹{refundVolume.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-[#697386] font-mono tabular-nums">
              of ₹{settledVolume.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#697386]">
            Auto-refund ceiling: ₹10,000
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-[#697386]">Pending Sign-Off</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-[#0a2540] tabular-nums">
              {stats?.disputes.pending_human_review ?? 0}
            </span>
            <button
              onClick={() => onNavigate('approvals')}
              className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
            >
              Review queue &rarr;
            </button>
          </div>
          <div className="mt-1 text-[11px] text-[#697386]">
            Requires Risk Lead or Admin
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-[#697386]">Ledger &amp; Security</div>
          <div className="mt-1.5 flex items-center justify-between">
            <span
              className={`inline-flex items-center space-x-1.5 text-sm font-semibold ${
                isChainIntact ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isChainIntact ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-600" />
              )}
              <span>{isChainIntact ? 'Hash Chain Intact' : 'Tamper Detected'}</span>
            </span>
          </div>
          <div className="mt-2 text-[11px] text-[#697386] flex items-center justify-between">
            <span>{stats?.security.threats_blocked ?? 0} injections blocked</span>
            <button
              onClick={() => onNavigate('audit')}
              className="text-[#2563eb] hover:text-[#1d4ed8] font-medium cursor-pointer"
            >
              Verify
            </button>
          </div>
        </div>
      </div>

      {/* 2. Primary Workspace: Recent Disputes Table (7 cols) + Decision Controls (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <ClaimsQueueCard
            disputes={disputes}
            transactions={transactions}
            onNavigate={onNavigate}
            onRunQuickDemo={onRunQuickDemo}
          />
        </div>

        <div className="lg:col-span-5">
          <TopologyCard
            stats={stats}
            transactions={transactions}
            onRunQuickDemo={onRunQuickDemo}
            onNavigate={onNavigate}
          />
        </div>
      </div>

      {/* 3. Operational Boundaries Summary */}
      <div className="bg-white border border-[#e3e8ee] rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0a2540]">
              Governance &amp; Separation of Duties
            </h2>
            <p className="text-xs text-[#697386] mt-0.5">
              How claims move from intake to ledger settlement without granting models direct payout authority
            </p>
          </div>
          <button
            onClick={() => onNavigate('policy')}
            className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] flex items-center space-x-1 cursor-pointer"
          >
            <span>View policy rules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[#e3e8ee]">
          <div>
            <div className="text-xs font-semibold text-[#0a2540]">1. Advisory Only</div>
            <p className="text-xs text-[#425466] mt-1 leading-relaxed">
              Intake and policy-advisory nodes classify disputes and cite rules, with no credentials to move funds.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#0a2540]">2. Deterministic Gate</div>
            <p className="text-xs text-[#425466] mt-1 leading-relaxed">
              Pure-Python rules enforce the ₹10,000 cap, 60-day window, and merchant velocity. Fails closed on error.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#0a2540]">3. Checkpoint Sign-Off</div>
            <p className="text-xs text-[#425466] mt-1 leading-relaxed">
              Claims above ₹10,000 or flagged for risk suspend at a persistent checkpoint until a Risk Lead approves.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#0a2540]">4. Scoped Execution</div>
            <p className="text-xs text-[#425466] mt-1 leading-relaxed">
              Refund execution requires a single-use HMAC-signed token (60s TTL) and writes to a SHA-256 audit chain.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
