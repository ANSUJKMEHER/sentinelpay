import React from 'react';
import {
  ArrowLeftRight,
  CheckSquare,
  FileText,
  Home,
  Lock,
  Scale,
  Shield,
  Sliders,
} from 'lucide-react';

interface SidebarDockProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  disputesCount?: number;
  pendingApprovalsCount?: number;
  txCount?: number;
  systemHealthy?: boolean;
  currentRole: string;
  onPersonaChange: (username: string) => void;
}

export const SidebarDock: React.FC<SidebarDockProps> = ({
  activeTab,
  setActiveTab,
  disputesCount = 0,
  pendingApprovalsCount = 0,
  txCount = 0,
  systemHealthy = true,
  currentRole,
  onPersonaChange,
}) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    {
      id: 'disputes',
      label: 'Disputes',
      icon: Scale,
      count: disputesCount > 0 ? disputesCount : undefined,
    },
    {
      id: 'approvals',
      label: 'Approvals',
      icon: CheckSquare,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      icon: ArrowLeftRight,
      count: txCount > 0 ? txCount : undefined,
    },
  ];

  const governanceItems = [
    { id: 'audit', label: 'Audit Ledger', icon: FileText },
    { id: 'policy', label: 'Policy Rules', icon: Sliders },
    { id: 'security', label: 'Security Checks', icon: Lock },
  ];

  return (
    <aside className="w-60 h-screen sticky top-0 bg-white border-r border-[#e3e8ee] flex flex-col justify-between z-40 flex-shrink-0 hidden md:flex">
      <div>
        {/* Brand Header */}
        <div className="h-14 px-4 border-b border-[#e3e8ee] flex items-center justify-between">
          <button
            onClick={() => setActiveTab('overview')}
            className="flex items-center space-x-2.5 text-left cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-md bg-[#0a2540] flex items-center justify-center text-white">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-[#0a2540] block leading-none">
                SentinelPay
              </span>
              <span className="text-[11px] text-[#697386] block mt-0.5">
                Dispute Operations
              </span>
            </div>
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="px-3 py-4 space-y-6">
          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#697386] uppercase tracking-wider">
              Operations
            </div>
            <nav className="space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-2.5 py-2 rounded-md text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f1f5f9] text-[#0a2540]'
                        : 'text-[#425466] hover:text-[#0a2540] hover:bg-[#f6f8fa]'
                    }`}
                  >
                    <span className="flex items-center space-x-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#2563eb]' : 'text-[#697386]'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-mono font-medium">
                        {item.badge}
                      </span>
                    )}
                    {item.count !== undefined && item.badge === undefined && (
                      <span className="text-[11px] font-mono text-[#697386]">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#697386] uppercase tracking-wider">
              Governance
            </div>
            <nav className="space-y-0.5">
              {governanceItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-2.5 py-2 rounded-md text-[13px] font-medium flex items-center space-x-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f1f5f9] text-[#0a2540]'
                        : 'text-[#425466] hover:text-[#0a2540] hover:bg-[#f6f8fa]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#2563eb]' : 'text-[#697386]'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Operator & Status Footer */}
      <div className="p-3 border-t border-[#e3e8ee] space-y-2.5 bg-[#fafbfc]">
        <div>
          <label className="block text-[11px] font-medium text-[#697386] mb-1">
            Active Role
          </label>
          <select
            className="w-full bg-white border border-[#e3e8ee] rounded-md px-2.5 py-1.5 text-xs font-medium text-[#0a2540] focus:outline-none focus:border-[#2563eb] cursor-pointer"
            value={currentRole}
            onChange={(e) => onPersonaChange(e.target.value)}
          >
            <option value="ops_analyst">Ops Analyst</option>
            <option value="risk_lead">Risk Lead (Approver)</option>
            <option value="merchant_apex">Merchant: Apex Cloud</option>
            <option value="merchant_quickbite">Merchant: QuickBite</option>
            <option value="admin">FinOps Admin</option>
            <option value="auditor">Auditor (Read-Only)</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#425466] pt-1">
          <span className="flex items-center space-x-1.5">
            <span className={`w-2 h-2 rounded-full ${systemHealthy ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <span>{systemHealthy ? 'Ledger & API Online' : 'Service Degraded'}</span>
          </span>
          <span className="font-mono text-[10px] text-[#697386]">v1.0</span>
        </div>
      </div>
    </aside>
  );
};
