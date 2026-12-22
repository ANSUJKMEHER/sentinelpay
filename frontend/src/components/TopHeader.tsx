import React from 'react';
import { RefreshCw } from 'lucide-react';

interface TopHeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: string;
  onPersonaChange: (username: string) => void;
  systemHealthy: boolean;
  onRunQuickDemo: (type: 'auto' | 'high_val' | 'adversarial') => void;
  onRefresh: () => void;
  disputesCount?: number;
  approvalsCount?: number;
  txCount?: number;
}

const TAB_TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: 'Operations Overview',
    subtitle: 'Real-time dispute volume, policy gating, and settlement ledger status',
  },
  disputes: {
    title: 'Disputes',
    subtitle: 'Review claims, inspect submitted evidence, and run automated triage',
  },
  approvals: {
    title: 'Pending Approvals',
    subtitle: 'High-value or flagged claims awaiting Risk Lead sign-off',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Settled payment records and eligible refund balances',
  },
  audit: {
    title: 'Audit Ledger',
    subtitle: 'Tamper-evident SHA-256 hash-chained operational records',
  },
  policy: {
    title: 'Policy Rules',
    subtitle: 'Deterministic thresholds enforced prior to any refund execution',
  },
  security: {
    title: 'Security Checks',
    subtitle: 'Prompt-injection defense and Luhn-verified PII redaction',
  },
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  onPersonaChange,
  onRunQuickDemo,
  onRefresh,
  approvalsCount = 0,
}) => {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  const roleScopeLabel: Record<string, string> = {
    ops_analyst: 'Internal Operations',
    risk_lead: 'Approver (Tier 2)',
    admin: 'FinOps Admin',
    merchant_apex: 'Tenant: mch_apex_01',
    merchant_quickbite: 'Tenant: mch_quickbite_02',
    auditor: 'Read-Only Audit',
  };

  return (
    <header className="border-b border-[#e3e8ee] bg-white sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Page Title */}
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-base font-semibold text-[#0a2540] tracking-tight">
                {meta.title}
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#f1f5f9] text-[#425466] text-[11px] font-medium">
                {roleScopeLabel[currentRole] || currentRole}
              </span>
            </div>
            <p className="text-xs text-[#697386] hidden sm:block mt-0.5">{meta.subtitle}</p>
          </div>

          {/* Right Toolbar */}
          <div className="flex items-center space-x-2">
            {/* Mobile role switcher (hidden on md+ where sidebar handles it) */}
            <select
              className="md:hidden bg-white border border-[#e3e8ee] rounded-md px-2 py-1.5 text-xs font-medium text-[#0a2540]"
              value={currentRole}
              onChange={(e) => onPersonaChange(e.target.value)}
            >
              <option value="ops_analyst">Ops Analyst</option>
              <option value="risk_lead">Risk Lead</option>
              <option value="merchant_apex">Merchant Apex</option>
              <option value="merchant_quickbite">Merchant QuickBite</option>
              <option value="admin">FinOps Admin</option>
              <option value="auditor">Auditor</option>
            </select>

            <button
              onClick={onRefresh}
              title="Refresh data"
              className="p-1.5 rounded-md border border-[#e3e8ee] bg-white hover:bg-[#f6f8fa] text-[#425466] hover:text-[#0a2540] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onRunQuickDemo('high_val')}
              className="px-3 py-1.5 rounded-md border border-[#e3e8ee] bg-white hover:bg-[#f6f8fa] text-[#0a2540] text-xs font-medium transition-colors cursor-pointer"
            >
              Simulate Escalation (₹25k)
            </button>

            <button
              onClick={() => onRunQuickDemo('auto')}
              className="px-3 py-1.5 rounded-md bg-[#0a2540] hover:bg-[#1a3a5c] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Simulate Claim (₹150)
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip (only visible on small screens < md) */}
        <nav className="flex md:hidden items-center space-x-4 overflow-x-auto border-t border-[#e3e8ee] py-2 no-scrollbar">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'disputes', label: 'Disputes' },
            { id: 'approvals', label: `Approvals${approvalsCount ? ` (${approvalsCount})` : ''}` },
            { id: 'transactions', label: 'Transactions' },
            { id: 'audit', label: 'Audit' },
            { id: 'policy', label: 'Policies' },
            { id: 'security', label: 'Security' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`text-xs font-medium whitespace-nowrap ${
                activeTab === t.id ? 'text-[#2563eb]' : 'text-[#697386]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
