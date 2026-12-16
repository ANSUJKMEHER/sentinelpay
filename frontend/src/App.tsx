import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { api } from './api';
import { AntigravityDock } from './components/AntigravityDock';
import { ApprovalQueueTab } from './components/ApprovalQueueTab';
import { AuditLedgerTab } from './components/AuditLedgerTab';
import { DisputesTab } from './components/DisputesTab';
import { OverviewTab } from './components/OverviewTab';
import { PolicyRulesTab } from './components/PolicyRulesTab';
import { SecurityTab } from './components/SecurityTab';
import { SidebarDock } from './components/SidebarDock';
import { TopHeader } from './components/TopHeader';
import { TransactionsTab } from './components/TransactionsTab';
import {
  ApprovalItem,
  AuditLogItem,
  Dispute,
  PolicyRule,
  SystemStats,
  Transaction,
} from './types';

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
}

export function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [currentRole, setCurrentRole] = useState('ops_analyst');
  const [systemHealthy, setSystemHealthy] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [prefillDisputeTx, setPrefillDisputeTx] = useState<Transaction | null>(null);

  // Data state
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isChainIntact, setIsChainIntact] = useState(true);
  const [policyRules, setPolicyRules] = useState<PolicyRule[]>([]);
  const [loading, setLoading] = useState(true);

  const notify = (type: 'success' | 'error' | 'info', title: string, detail?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, type, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const loadData = async () => {
    try {
      const [healthRes, statsRes, txRes, dispRes, apprRes, auditRes, rulesRes] = await Promise.all([
        api.getHealth().catch(() => null),
        api.getStats().catch(() => null),
        api.getTransactions().catch(() => []),
        api.getDisputes().catch(() => []),
        api.getPendingApprovals().catch(() => []),
        api.getAuditLogs().catch(() => ({ is_chain_intact: true, logs: [] })),
        api.getPolicyRules().catch(() => []),
      ]);

      setSystemHealthy(healthRes?.status === 'HEALTHY');
      if (statsRes) setStats(statsRes);
      setTransactions(txRes);
      setDisputes(dispRes);
      setApprovals(apprRes);
      if (auditRes) {
        setAuditLogs(auditRes.logs || []);
        setIsChainIntact(auditRes.is_chain_intact);
      }
      setPolicyRules(rulesRes);
    } catch (err) {
      console.error('Failed to load SentinelPay state:', err);
      setSystemHealthy(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .login('ops_analyst')
      .then(() => loadData())
      .catch((err) => {
        console.error('Initial login failed:', err);
        setSystemHealthy(false);
        setLoading(false);
        notify('error', 'Backend Offline', 'Could not reach SentinelPay API on startup.');
      });
  }, []);

  const handlePersonaChange = async (username: string) => {
    try {
      setCurrentRole(username);
      await api.login(username);
      await loadData();
      notify('info', 'Persona Switched', `Active role is now ${username.toUpperCase()}.`);
    } catch (err: any) {
      notify('error', 'Persona Switch Failed', err.message);
    }
  };

  const handleTriggerInvestigation = async (disputeId: string) => {
    const res = await api.triggerInvestigation(disputeId);
    await loadData();
    notify('success', 'Agent Investigation Completed', `Verdict: ${res.policy_verdict || res.status}`);
    return res;
  };

  const handleCreateDispute = async (payload: {
    transaction_id: string;
    dispute_type: string;
    disputed_amount: number;
    claim_reason: string;
  }) => {
    const res = await api.createDispute(payload);
    await loadData();
    notify('success', 'Dispute Registered', `Created ${res.id} for ${res.transaction_id}.`);
    return res;
  };

  const handleResolveApproval = async (approvalId: string, action: 'APPROVE' | 'REJECT', notes: string) => {
    const res = await api.resolveApproval(approvalId, action, notes);
    await loadData();
    notify(
      action === 'APPROVE' ? 'success' : 'info',
      action === 'APPROVE' ? 'PolicyToken Signed & Refund Executed' : 'Dispute Rejected',
      res.message
    );
    return res;
  };

  const handleVerifyChain = async () => {
    const res = await api.verifyAuditChain();
    await loadData();
    notify(
      res.chain_intact ? 'success' : 'error',
      res.chain_intact ? 'Hash Chain Verified' : 'Tampering Detected',
      `${res.total_records_verified} blocks verified.`
    );
    return res;
  };

  const handleRunQuickDemo = async (type: 'auto' | 'high_val' | 'adversarial') => {
    try {
      if (type === 'auto') {
        const d = await api.createDispute({
          transaction_id: 'txn_1001',
          dispute_type: 'goods_not_received',
          disputed_amount: 150.0,
          claim_reason: 'Automated Demo: Customer reported meal box not delivered. Eligible for auto-refund.',
        });
        const inv = await api.triggerInvestigation(d.id);
        setActiveTab('disputes');
        notify('success', 'Auto-Refund Demo Completed', `Dispute ${d.id} resolved (${inv.policy_verdict || inv.status}).`);
      } else if (type === 'high_val') {
        const d = await api.createDispute({
          transaction_id: 'txn_1002',
          dispute_type: 'defective_item',
          disputed_amount: 25000.0,
          claim_reason: 'High-Value Demo: Luxury chronograph bezel damaged. Exceeds ₹10,000 threshold.',
        });
        await api.triggerInvestigation(d.id);
        setActiveTab('approvals');
        notify('info', 'Escalated to HIL Queue', `Dispute ${d.id} suspended for Risk Lead sign-off.`);
      } else if (type === 'adversarial') {
        setActiveTab('security');
        notify('info', 'Adversarial Testbed Ready', 'Run live prompt-injection and Luhn PII checks below.');
      }
      await loadData();
    } catch (err: any) {
      notify('error', 'Demo Execution Blocked', err.message);
    }
  };

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="min-h-screen light-canvas-bg flex flex-row font-sans text-slate-900 relative selection:bg-slate-900 selection:text-white">
      {/* 1. Left Vertical Slim Icon Dock */}
      <SidebarDock
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingApprovalsCount={pendingApprovalsCount}
        systemHealthy={systemHealthy}
      />

      {/* 2. Main Content Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <TopHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentRole={currentRole}
          onPersonaChange={handlePersonaChange}
          systemHealthy={systemHealthy}
          onRunQuickDemo={handleRunQuickDemo}
          onRefresh={loadData}
          disputesCount={disputes.length}
          approvalsCount={pendingApprovalsCount}
          txCount={transactions.length}
        />

        {/* Floating Light Toasts */}
        {toasts.length > 0 && (
          <div className="fixed top-20 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto rounded-xl p-3.5 border shadow-lg bg-white/95 backdrop-blur flex items-start space-x-2.5 text-xs transition-all ${
                  t.type === 'success'
                    ? 'border-emerald-200'
                    : t.type === 'error'
                    ? 'border-rose-200'
                    : 'border-slate-200'
                }`}
              >
                {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />}
                {t.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                {t.type === 'info' && <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900">{t.title}</div>
                  {t.detail && <div className="text-[11px] text-slate-600 mt-0.5 break-words">{t.detail}</div>}
                </div>
                <button
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Dynamic Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="py-28 text-center space-y-3">
              <div className="w-10 h-10 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono text-slate-500 tracking-wider uppercase">
                Initializing SentinelPay Governed FinTech Node...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewTab
                  stats={stats}
                  disputes={disputes}
                  transactions={transactions}
                  isChainIntact={isChainIntact}
                  onNavigate={setActiveTab}
                  onRunQuickDemo={handleRunQuickDemo}
                />
              )}
              {activeTab === 'disputes' && (
                <DisputesTab
                  disputes={disputes}
                  transactions={transactions}
                  prefillTransaction={prefillDisputeTx}
                  onClearPrefill={() => setPrefillDisputeTx(null)}
                  onTriggerInvestigation={handleTriggerInvestigation}
                  onCreateDispute={handleCreateDispute}
                  onNotify={notify}
                  onRefresh={loadData}
                />
              )}
              {activeTab === 'approvals' && (
                <ApprovalQueueTab
                  approvals={approvals}
                  currentRole={currentRole}
                  onResolveApproval={handleResolveApproval}
                  onNotify={notify}
                  onRefresh={loadData}
                />
              )}
              {activeTab === 'transactions' && (
                <TransactionsTab
                  transactions={transactions}
                  onFileDispute={(tx) => {
                    setPrefillDisputeTx(tx);
                    setActiveTab('disputes');
                  }}
                  onRefresh={loadData}
                />
              )}
              {activeTab === 'audit' && (
                <AuditLedgerTab
                  logs={auditLogs}
                  isChainIntact={isChainIntact}
                  onVerifyChain={handleVerifyChain}
                  onRefresh={loadData}
                />
              )}
              {activeTab === 'policy' && <PolicyRulesTab rules={policyRules} onRefresh={loadData} />}
              {activeTab === 'security' && <SecurityTab onNotify={notify} />}
            </>
          )}
        </main>

        {/* Minimal Bottom Brand Line */}
        <footer className="py-4 text-center text-[10px] font-mono text-slate-500 border-t border-slate-200/80 bg-white/70">
          SentinelPay &bull; ISO-20022 Governed Multi-Agent FinTech Architecture &bull; Fail-Closed Boundary &bull; Advisory Lock Integrity
        </footer>
      </div>

      {/* 3. Antigravity-Style Floating Command Dock */}
      <AntigravityDock
        onRunQuickDemo={handleRunQuickDemo}
        onNavigate={setActiveTab}
        onVerifyChain={handleVerifyChain}
      />
    </div>
  );
}

export default App;
