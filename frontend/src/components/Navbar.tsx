import React from 'react';
import { Shield, UserCheck } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: string;
  onPersonaChange: (username: string) => void;
  systemHealthy: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  onPersonaChange,
  systemHealthy,
}) => {
  const tabs = [
    { id: 'overview', label: 'Operations Cockpit' },
    { id: 'disputes', label: 'Disputes & Investigation' },
    { id: 'approvals', label: 'Human Approval Queue' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'audit', label: 'Audit & Cryptographic Ledger' },
    { id: 'policy', label: 'Deterministic Policies' },
    { id: 'security', label: 'Security & Adversarial Shield' },
  ];

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Tagline */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">Sentinel<span className="text-emerald-600">Pay</span></span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  GOVERNED AGENTIC FINTECH
                </span>
              </div>
              <p className="text-xs text-slate-500">Deterministic Policy Gated FinTech Orchestration</p>
            </div>
          </div>

          {/* Status Indicators & Persona Switcher */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-50 border border-slate-200">
              <span className={`w-2 h-2 rounded-full ${systemHealthy ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span className="text-slate-600">Policy Fail-Closed:</span>
              <span className="text-emerald-700 font-semibold">ACTIVE</span>
            </div>

            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs">
              <UserCheck className="w-4 h-4 text-slate-500 ml-1" />
              <span className="text-slate-500 hidden sm:inline">Role:</span>
              <select
                className="bg-transparent text-slate-900 font-medium focus:outline-none cursor-pointer pr-2"
                value={currentRole}
                onChange={(e) => onPersonaChange(e.target.value)}
              >
                <option value="ops_analyst" className="bg-white text-slate-900">Ops Analyst (General)</option>
                <option value="risk_lead" className="bg-white text-slate-900">Risk Lead (Approver)</option>
                <option value="merchant_apex" className="bg-white text-slate-900">Merchant Apex (Isolated)</option>
                <option value="merchant_quickbite" className="bg-white text-slate-900">Merchant QuickBite</option>
                <option value="admin" className="bg-white text-slate-900">FinOps Admin (Superuser)</option>
                <option value="auditor" className="bg-white text-slate-900">Auditor (Read-Only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 overflow-x-auto py-2 border-t border-slate-100 no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
