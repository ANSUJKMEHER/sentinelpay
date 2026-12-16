import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SystemStats, Transaction } from '../types';

interface TopologyCardProps {
  stats: SystemStats | null;
  transactions?: Transaction[];
  onRunQuickDemo: (type: 'auto' | 'high_val' | 'adversarial') => void;
  onNavigate: (tab: string) => void;
}

export const TopologyCard: React.FC<TopologyCardProps> = ({
  stats,
  transactions = [],
  onRunQuickDemo,
  onNavigate,
}) => {
  const [selectedNode, setSelectedNode] = useState<'intake' | 'investigation' | 'policy' | 'mcp'>('policy');

  const refundVolume = stats?.financial.total_refund_volume ?? 0;
  const settledVolume = transactions.reduce((acc, t) => acc + t.amount, 0);
  const volumeRatioPct = settledVolume > 0 ? ((refundVolume / settledVolume) * 100).toFixed(2) : '0.00';

  const nodeDetails = {
    intake: {
      name: 'Intake & Triage Node',
      type: 'LangGraph Orchestrator',
      status: 'OPERATIONAL',
      latency: '24ms',
      guarantee: 'State Checkpoint Isolation & Multi-Tenant Partitioning',
      description:
        'Validates dispute eligibility, normalizes claim payloads, strips homoglyphs, and initiates stateful LangGraph persistence.',
      security: 'PostgreSQL / SQLite Checkpoint Saver (Thread ID Isolated)',
    },
    investigation: {
      name: 'Multi-Agent Investigation',
      type: 'LLM Reasoner + OCR Agent',
      status: 'BOUNDED EXECUTION',
      latency: '110ms',
      guarantee: 'PII Redaction & Untrusted Evidence Delimiter Tagging',
      description:
        'Analyzes OCR receipts and customer claims. LLM outputs confidence score and recommendation but CANNOT move money.',
      security: 'Luhn PII Masking (CC, PAN, Aadhaar) + Adversarial Delimiters',
    },
    policy: {
      name: 'Deterministic Policy Engine',
      type: 'Pure Python Decision Gate',
      status: 'FAIL-CLOSED ARMED',
      latency: '2ms',
      guarantee: 'Mathematical Boundary Enforcement & Zero Probabilistic LLM Execution',
      description:
        'Evaluates rules (₹10,000 threshold, 60-day window, merchant dispute ratio). Issues cryptographically signed single-use policy tokens.',
      security: 'HMAC-SHA256 Signed Policy Tokens (60s TTL)',
    },
    mcp: {
      name: 'Financial MCP Gateway',
      type: 'Scoped MCP Tool Server',
      status: 'STRICTLY SCOPED',
      latency: '8ms',
      guarantee: 'Advisory Lock Concurrency & Idempotency Key De-duplication',
      description:
        'Requires valid signed policy token. Enforces atomic balance mutations with immediate rollback on error and error-audit persistence.',
      security: 'pg_advisory_xact_lock(89472918471) + Monotonic Hash-Chain',
    },
  };

  const current = nodeDetails[selectedNode];

  return (
    <div className="bg-white border border-slate-200/90 shadow-sm rounded-xl p-5 flex flex-col justify-between h-full space-y-4">
      {/* Top Header */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-mono font-semibold text-slate-900 tracking-widest uppercase">
                Settlement Pipeline
              </h3>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              LangGraph Multi-Agent States &bull; Advisory Lock Integrity
            </p>
          </div>

          {/* Minimalist Capacity Gauges */}
          <div className="flex items-center space-x-5 text-[11px] font-mono">
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Auto-Refund Cap</span>
              <span className="text-slate-800 font-medium tabular-nums">
                ₹10,000 Max
              </span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Refund Ratio</span>
              <span className="text-slate-800 font-medium tabular-nums">{volumeRatioPct}%</span>
            </div>
          </div>
        </div>

        {/* Linear Stage Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4">
          <button
            onClick={() => setSelectedNode('intake')}
            className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
              selectedNode === 'intake'
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80'
            }`}
          >
            <span className={`text-[10px] font-mono uppercase block mb-1 ${selectedNode === 'intake' ? 'text-slate-300' : 'text-slate-400'}`}>01 / Intake &rarr;</span>
            <span className={`text-xs font-medium block ${selectedNode === 'intake' ? 'text-white' : 'text-slate-900'}`}>LangGraph Intake</span>
            <span className={`text-[10px] mt-1 block ${selectedNode === 'intake' ? 'text-slate-300' : 'text-slate-500'}`}>Homoglyph Scrubber</span>
          </button>

          <button
            onClick={() => setSelectedNode('investigation')}
            className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
              selectedNode === 'investigation'
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80'
            }`}
          >
            <span className={`text-[10px] font-mono uppercase block mb-1 ${selectedNode === 'investigation' ? 'text-slate-300' : 'text-slate-400'}`}>02 / Evidence &rarr;</span>
            <span className={`text-xs font-medium block ${selectedNode === 'investigation' ? 'text-white' : 'text-slate-900'}`}>OCR &amp; Claims</span>
            <span className={`text-[10px] mt-1 block ${selectedNode === 'investigation' ? 'text-slate-300' : 'text-slate-500'}`}>PII Redaction</span>
          </button>

          <button
            onClick={() => setSelectedNode('policy')}
            className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
              selectedNode === 'policy'
                ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-300 shadow-sm'
                : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80'
            }`}
          >
            <span className="text-[10px] font-mono text-amber-700 uppercase block mb-1">03 / Policy &rarr;</span>
            <span className="text-xs font-medium text-slate-900 block">Python Gate</span>
            <span className="text-[10px] text-slate-600 mt-1 block">Fail-Closed Armed</span>
          </button>

          <button
            onClick={() => setSelectedNode('mcp')}
            className={`p-3 rounded-lg text-left transition-all cursor-pointer border ${
              selectedNode === 'mcp'
                ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-300 shadow-sm'
                : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80'
            }`}
          >
            <span className="text-[10px] font-mono text-emerald-700 uppercase block mb-1">04 / Gateway</span>
            <span className="text-xs font-medium text-slate-900 block">Financial MCP</span>
            <span className="text-[10px] text-slate-600 mt-1 block">Advisory Lock</span>
          </button>
        </div>

        {/* Inspection Detail */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-900 font-mono">{current.name}</span>
              <span className="text-[10px] font-mono text-slate-600 bg-white border border-slate-200 px-1.5 py-0.2 rounded">
                {current.type}
              </span>
            </div>
            <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-500">
              <span>Latency: <strong className="text-slate-900 tabular-nums">{current.latency}</strong></span>
              <span>&bull;</span>
              <span>Status: <strong className="text-emerald-700">{current.status}</strong></span>
            </div>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">{current.description}</p>
          <div className="text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-200/70 flex items-center justify-between">
            <span>Security Guarantee</span>
            <span className="text-slate-800 font-medium">{current.security}</span>
          </div>
        </div>
      </div>

      {/* Action Row */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-slate-500">
          State: Fully Synchronized
        </span>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onRunQuickDemo('auto')}
            className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
          >
            Run Auto-Refund
          </button>
          <button
            onClick={() => onRunQuickDemo('high_val')}
            className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
          >
            Run HIL Escalation
          </button>
          <button
            onClick={() => onNavigate('disputes')}
            className="px-2.5 py-1 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900 text-xs font-medium transition-colors flex items-center space-x-1 cursor-pointer"
          >
            <span>Details</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
