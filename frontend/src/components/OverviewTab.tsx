import React from 'react';
import { ArrowRight } from 'lucide-react';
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
  return (
    <div className="space-y-6 py-5 pb-24">
      {/* Sleek Continuous Telemetry Bar */}
      <div className="bg-white border border-slate-200/90 shadow-sm rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-0 sm:divide-x divide-slate-100">
        {/* Metric 1 */}
        <div className="sm:px-4 first:pl-0 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            Disputes Ingested
          </div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tracking-tight tabular-nums">
            {stats?.disputes.total ?? 0}
          </div>
          <div className="text-[11px] text-slate-500">
            LangGraph Managed
          </div>
        </div>

        {/* Metric 2 */}
        <div className="sm:px-4 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            Auto-Refunded
          </div>
          <div className="text-2xl font-semibold text-emerald-600 font-mono tracking-tight tabular-nums">
            {stats?.disputes.resolved_refunded ?? 0}
          </div>
          <div className="text-[11px] text-slate-500">
            &le; ₹10k Threshold
          </div>
        </div>

        {/* Metric 3 */}
        <div className="sm:px-4 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            HIL Queue
          </div>
          <div className="text-2xl font-semibold text-amber-600 font-mono tracking-tight tabular-nums">
            {stats?.disputes.pending_human_review ?? 0}
          </div>
          <div className="text-[11px] text-slate-500">
            Requires Signer
          </div>
        </div>

        {/* Metric 4 */}
        <div className="sm:px-4 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            Refund Volume
          </div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tracking-tight tabular-nums">
            ₹{(stats?.financial.total_refund_volume ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500">
            Settled via MCP
          </div>
        </div>

        {/* Metric 5 */}
        <div className="sm:px-4 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            Threats Filtered
          </div>
          <div className="text-2xl font-semibold text-slate-700 font-mono tracking-tight tabular-nums">
            {stats?.security.threats_blocked ?? 0}
          </div>
          <div className="text-[11px] text-slate-500">
            Injections &amp; Homoglyphs
          </div>
        </div>

        {/* Metric 6 */}
        <div className="sm:px-4 last:pr-0 space-y-1">
          <div className="text-[10px] font-mono tracking-widest uppercase text-slate-500">
            Ledger Hash Chain
          </div>
          <div
            className={`text-xl font-semibold font-mono tracking-tight flex items-center space-x-1.5 pt-0.5 ${
              isChainIntact ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isChainIntact ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <span>{isChainIntact ? 'INTACT' : 'TAMPERED'}</span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            Lock #89472918471
          </div>
        </div>
      </div>

      {/* Main Content: Pipeline Topology (7 cols) + Queue (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7">
          <TopologyCard
            stats={stats}
            transactions={transactions}
            onRunQuickDemo={onRunQuickDemo}
            onNavigate={onNavigate}
          />
        </div>

        <div className="lg:col-span-5">
          <ClaimsQueueCard
            disputes={disputes}
            transactions={transactions}
            onNavigate={onNavigate}
            onRunQuickDemo={onRunQuickDemo}
          />
        </div>
      </div>

      {/* Secondary Row: Governance Architecture */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xs font-mono font-semibold uppercase tracking-widest text-slate-700">
              Governance Architecture
            </h2>
            <p className="text-[11px] text-slate-500">
              Four Core Invariants of the SentinelPay FinTech Monolith
            </p>
          </div>
          <button
            onClick={() => onNavigate('policy')}
            className="text-xs text-slate-600 hover:text-slate-900 transition-colors flex items-center space-x-1 font-mono"
          >
            <span>View All Rules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Pillar 1 */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4 space-y-2 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-medium">
                01 // REASONING
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 tracking-tight">
              Probabilistic Decoupling
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              LLMs evaluate facts and recommend confidence, but possess zero credentials or tools to move money or modify database balance.
            </p>
            <div className="pt-2 border-t border-slate-100 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>Financial Movement</span>
              <span className="text-slate-800 font-medium">DENIED BY DESIGN</span>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4 space-y-2 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-medium">
                02 // POLICY GATE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 tracking-tight">
              Pure-Python Decision Engine
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Evaluates hard mathematical bounds (₹10,000 threshold, 60-day window, merchant dispute ratio). Issues HMAC-signed single-use tokens.
            </p>
            <div className="pt-2 border-t border-slate-100 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>Failure Mode</span>
              <span className="text-emerald-700 font-medium">FAIL-CLOSED ARMED</span>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4 space-y-2 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-medium">
                03 // SUSPENSION
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 tracking-tight">
              Persistent Checkpointing
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              High-value transactions suspend execution in persistent PostgreSQL/SQLite checkpointers until an authorized Risk Lead cryptographically signs off.
            </p>
            <div className="pt-2 border-t border-slate-100 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>Multi-Process Recovery</span>
              <span className="text-slate-800 font-medium">VERIFIED IN CI</span>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4 space-y-2 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-medium">
                04 // MCP GATEWAY
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 tracking-tight">
              Scoped MCP Execution
            </h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Financial tools enforce advisory lock serialization, single-use token consumption, and atomic balance rollbacks with immutable error audits.
            </p>
            <div className="pt-2 border-t border-slate-100 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>PostgreSQL Lock</span>
              <span className="text-slate-800 font-mono font-medium">LOCK #89472918471</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
