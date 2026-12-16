import React from 'react';
import { Plus, RefreshCw } from 'lucide-react';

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

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  onPersonaChange,
  systemHealthy,
  onRunQuickDemo,
  onRefresh,
  disputesCount = 0,
  approvalsCount = 0,
  txCount = 0,
}) => {
  const tabs = [
    { id: 'overview', label: 'Cockpit' },
    { id: 'disputes', label: 'Disputes', count: disputesCount },
    { id: 'approvals', label: 'HIL Queue', count: approvalsCount, highlight: approvalsCount > 0 },
    { id: 'transactions', label: 'Transactions', count: txCount },
    { id: 'audit', label: 'Audit Ledger' },
    { id: 'policy', label: 'Policies' },
    { id: 'security', label: 'Security' },
  ];

  const roleBadgeMap: Record<string, { label: string; style: string }> = {
    ops_analyst: { label: 'OPS FULL ACCESS', style: 'bg-slate-100 text-slate-700 border-slate-200' },
    risk_lead: { label: 'TIER-2 APPROVER', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    admin: { label: 'SUPERUSER ADMIN', style: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    merchant_apex: { label: 'TENANT: mch_apex_01', style: 'bg-amber-50 text-amber-700 border-amber-200' },
    merchant_quickbite: { label: 'TENANT: mch_quickbite_02', style: 'bg-amber-50 text-amber-700 border-amber-200' },
    auditor: { label: 'READ-ONLY AUDITOR', style: 'bg-slate-100 text-slate-600 border-slate-200' },
  };
  const activeBadge = roleBadgeMap[currentRole] || roleBadgeMap.ops_analyst;

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Sleek Navigation Bar */}
        <div className="flex items-center justify-between h-14">
          {/* Left: Minimal Node Tag & Status */}
          <div className="flex items-center space-x-3">
            <span className="font-mono font-semibold text-xs tracking-tight text-slate-900">
              SP-NODE-01
            </span>
            <span className="text-slate-300 text-xs">/</span>
            <div className="flex items-center space-x-1.5 text-[11px] font-mono text-slate-600">
              <span className={`w-1.5 h-1.5 rounded-full ${systemHealthy ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{systemHealthy ? 'FAIL-CLOSED ACTIVE' : 'NODE DEGRADED'}</span>
            </div>
            <span className={`hidden lg:inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${activeBadge.style}`}>
              {activeBadge.label}
            </span>
          </div>

          {/* Right: Persona & Action Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onRefresh}
              title="Refresh State"
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            {/* Persona Switcher */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 text-xs text-slate-700">
              <span className="text-slate-500 text-[11px] mr-1.5">Role:</span>
              <select
                className="bg-transparent text-slate-900 text-xs font-medium focus:outline-none cursor-pointer pr-1"
                value={currentRole}
                onChange={(e) => onPersonaChange(e.target.value)}
              >
                <option value="ops_analyst" className="bg-white text-slate-900">Ops Analyst</option>
                <option value="risk_lead" className="bg-white text-slate-900">Risk Lead (Approver)</option>
                <option value="merchant_apex" className="bg-white text-slate-900">Merchant Apex</option>
                <option value="merchant_quickbite" className="bg-white text-slate-900">Merchant QuickBite</option>
                <option value="admin" className="bg-white text-slate-900">FinOps Admin</option>
                <option value="auditor" className="bg-white text-slate-900">Auditor</option>
              </select>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={() => onRunQuickDemo('auto')}
              className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors flex items-center space-x-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Execute Claim</span>
            </button>
          </div>
        </div>

        {/* Minimal Horizontal Tabs */}
        <nav className="flex items-center space-x-5 overflow-x-auto border-t border-slate-100 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 text-xs font-medium whitespace-nowrap transition-colors flex items-center space-x-1.5 relative cursor-pointer ${
                  isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${
                      tab.highlight
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : isActive
                        ? 'bg-slate-100 text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900 rounded-t" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
