import React from 'react';
import {
  Cpu,
  LayoutDashboard,
  Receipt,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface SidebarDockProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingApprovalsCount?: number;
  systemHealthy?: boolean;
}

export const SidebarDock: React.FC<SidebarDockProps> = ({
  activeTab,
  setActiveTab,
  pendingApprovalsCount = 0,
  systemHealthy = true,
}) => {
  const navItems = [
    { id: 'overview', label: 'Operations Cockpit', icon: LayoutDashboard },
    { id: 'disputes', label: 'Disputes & Claims', icon: Scale },
    {
      id: 'approvals',
      label: 'Human Approval Queue',
      icon: UserCheck,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
    { id: 'transactions', label: 'Transactions Ledger', icon: Receipt },
    { id: 'audit', label: 'Cryptographic Ledger', icon: ShieldCheck },
    { id: 'policy', label: 'Deterministic Policies', icon: Cpu },
    { id: 'security', label: 'Adversarial Shield', icon: ShieldAlert },
  ];

  return (
    <aside className="w-14 h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col justify-between items-center py-4 z-40 flex-shrink-0">
      {/* Brand Icon */}
      <div className="flex flex-col items-center space-y-3">
        <button
          onClick={() => setActiveTab('overview')}
          title="SentinelPay Platform"
          className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-white hover:bg-slate-800 transition-colors cursor-pointer shadow-sm"
        >
          <Shield className="w-4 h-4 text-white" />
        </button>

        <div className="w-6 h-[1px] bg-slate-200" />

        {/* Navigation Items */}
        <nav className="flex flex-col space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <div key={item.id} className="relative group flex items-center justify-center">
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors relative cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 border border-slate-200 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-900' : 'text-slate-500'}`} />

                  {/* Optional Counter Badge */}
                  {item.badge !== undefined && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center font-mono shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </button>

                {/* Tooltip */}
                <div className="absolute left-14 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] font-sans text-white whitespace-nowrap shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                  {item.label}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Health Pulse */}
      <div className="flex flex-col items-center">
        <div
          title={systemHealthy ? 'All Systems Healthy' : 'System Degraded / Offline'}
          className="w-7 h-7 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors"
        >
          <span className={`w-2 h-2 rounded-full ${systemHealthy ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        </div>
      </div>
    </aside>
  );
};
