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

  const steps = [
    {
      id: 'intake' as const,
      step: 'Stage 1',
      title: 'Intake & Screening',
      meta: 'NFKD + Homoglyph Shield',
      badge: 'Active',
      description:
        'Validates claim schema, masks Luhn credit cards / PAN / Aadhaar, and blocks direct prompt-injection attempts before workflow execution.',
      guarantee: 'Thread-isolated checkpointing',
    },
    {
      id: 'investigation' as const,
      step: 'Stage 2',
      title: 'Transaction & Evidence Review',
      meta: 'Read-only MCP tools',
      badge: 'Bounded',
      description:
        'Fetches settled transaction balances, merchant dispute rate, customer chargeback history, and screens OCR evidence text as untrusted data.',
      guarantee: 'Tenant isolation per merchant',
    },
    {
      id: 'policy' as const,
      step: 'Stage 3',
      title: 'Deterministic Policy Gate',
      meta: '₹10,000 cap · 60-day window',
      badge: 'Fail-Closed',
      description:
        'Evaluates hard rules in pure Python with zero LLM dependence. Issues a 60s HMAC-signed PolicyToken or escalates to the Approval Queue.',
      guarantee: 'Single-use signed tokens',
    },
    {
      id: 'mcp' as const,
      step: 'Stage 4',
      title: 'Settlement & Audit Chain',
      meta: 'Advisory lock #89472918471',
      badge: 'Atomic',
      description:
        'Verifies token claims and idempotency key, updates transaction balance with row locking, and appends a SHA-256 hash-chained audit block.',
      guarantee: 'Replay & fork protection',
    },
  ];

  const active = steps.find((s) => s.id === selectedNode) || steps[2];

  return (
    <div className="bg-white border border-[#e3e8ee] rounded-lg flex flex-col justify-between">
      <div className="px-5 py-4 border-b border-[#e3e8ee] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#0a2540]">Decision Pipeline</h3>
          <p className="text-xs text-[#697386] mt-0.5">
            Refund ratio: <span className="font-mono text-[#0a2540]">{volumeRatioPct}%</span> of settled volume
          </p>
        </div>
        <button
          onClick={() => onNavigate('security')}
          className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] cursor-pointer"
        >
          Test guards &rarr;
        </button>
      </div>

      {/* Clean Vertical Step List */}
      <div className="divide-y divide-[#e3e8ee]">
        {steps.map((s) => {
          const isSelected = selectedNode === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedNode(s.id)}
              className={`w-full px-5 py-3 text-left transition-colors cursor-pointer flex items-center justify-between ${
                isSelected ? 'bg-[#f6f8fa]' : 'hover:bg-[#fafbfc]'
              }`}
            >
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] font-mono text-[#697386]">{s.step}</span>
                  <span className="text-xs font-semibold text-[#0a2540]">{s.title}</span>
                </div>
                <div className="text-[11px] text-[#697386] mt-0.5">{s.meta}</div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  isSelected
                    ? 'bg-[#0a2540] text-white'
                    : 'bg-[#f1f5f9] text-[#425466]'
                }`}
              >
                {s.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Detail */}
      <div className="p-4 bg-[#f6f8fa] border-t border-[#e3e8ee] space-y-2">
        <div className="text-xs font-semibold text-[#0a2540]">{active.title}</div>
        <p className="text-xs text-[#425466] leading-relaxed">{active.description}</p>
        <div className="pt-2 border-t border-[#e3e8ee] flex items-center justify-between text-[11px]">
          <span className="text-[#697386]">Control: <strong className="text-[#0a2540] font-medium">{active.guarantee}</strong></span>
          <button
            onClick={() => onRunQuickDemo('adversarial')}
            className="text-[#2563eb] hover:text-[#1d4ed8] font-medium inline-flex items-center space-x-1 cursor-pointer"
          >
            <span>Open Security Lab</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
