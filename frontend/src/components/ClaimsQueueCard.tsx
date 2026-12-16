import React from 'react';
import { ArrowRight, Filter, Receipt, Zap } from 'lucide-react';
import { Dispute, Transaction } from '../types';

interface ClaimsQueueCardProps {
  disputes: Dispute[];
  transactions: Transaction[];
  onNavigate: (tab: string) => void;
  onSelectDispute?: (dispute: Dispute) => void;
  onRunQuickDemo: (type: 'auto' | 'high_val' | 'adversarial') => void;
}

export const ClaimsQueueCard: React.FC<ClaimsQueueCardProps> = ({
  disputes,
  onNavigate,
  onRunQuickDemo,
}) => {
  const totalVolume = disputes.reduce((acc, d) => acc + (d.disputed_amount || 0), 0);

  return (
    <div className="sleek-panel rounded-xl p-5 relative overflow-hidden flex flex-col justify-between h-full">
      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3.5 hairline-b">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 tracking-wider uppercase font-mono">
              Claims Queue
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Total: <span className="text-slate-700 font-mono font-medium tabular-nums">{disputes.length} items</span> &bull; Volume:{' '}
              <span className="text-slate-900 font-mono font-semibold tabular-nums">
                ₹{totalVolume.toLocaleString('en-IN')}
              </span>
            </p>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => onNavigate('disputes')}
              className="p-1.5 rounded-md bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              title="Filter & Search"
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dispute Cards List */}
        <div className="mt-3.5 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {disputes.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                <Receipt className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-500">No active claims in queue.</p>
              <button
                onClick={() => onRunQuickDemo('auto')}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors inline-flex items-center space-x-1.5 cursor-pointer shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-white" />
                <span>Ingest Sample Claim</span>
              </button>
            </div>
          ) : (
            disputes.map((d) => {
              const isAuto = d.policy_verdict === 'AUTO_APPROVED' || d.status === 'RESOLVED_REFUNDED';
              const isHIL = d.human_required || d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL';
              const isRejected = d.policy_verdict === 'POLICY_REJECTED' || d.status === 'RESOLVED_REJECTED';

              return (
                <div
                  key={d.id}
                  className="p-3 rounded-lg bg-slate-50/70 hover:bg-slate-100/80 border border-slate-200/80 hover:border-slate-300 transition-colors relative group"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-900 font-mono tracking-tight">
                      {d.id}
                    </span>

                    <div>
                      {isAuto && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          AUTO APPROVED
                        </span>
                      )}
                      {isHIL && !isAuto && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          HIL QUEUE
                        </span>
                      )}
                      {isRejected && !isAuto && !isHIL && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-rose-50 text-rose-700 border border-rose-200">
                          REJECTED
                        </span>
                      )}
                      {!isAuto && !isHIL && !isRejected && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-white text-slate-600 border border-slate-200">
                          {d.status}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] py-2 border-y border-slate-200/70 font-mono">
                    <div>
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider">Merchant</span>
                      <span className="text-slate-700 font-normal truncate block">{d.merchant_id}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider">Disputed Amount</span>
                      <span className="text-slate-900 font-semibold tabular-nums">
                        ₹{d.disputed_amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider">Stage</span>
                      <span className="text-slate-700 text-[10px]">{d.current_stage}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider">AI Confidence</span>
                      {d.ai_confidence !== undefined && d.ai_confidence !== null ? (
                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-slate-700 rounded-full"
                              style={{ width: `${d.ai_confidence * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-600 tabular-nums">
                            {(d.ai_confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">Pending</span>
                      )}
                    </div>
                  </div>

                  {/* Category Pill Tag & Link */}
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-mono font-normal bg-white text-slate-600 border border-slate-200">
                      <span>{d.disputed_amount <= 10000 ? 'Auto-Refund Eligible (≤ ₹10k)' : 'Escalation Required'}</span>
                    </span>

                    <button
                      onClick={() => onNavigate('disputes')}
                      className="text-[11px] text-slate-600 hover:text-slate-900 font-medium flex items-center space-x-1 transition-colors font-mono"
                    >
                      <span>Investigate</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="pt-3.5 hairline-t flex items-center justify-between">
        <button
          onClick={() => onNavigate('disputes')}
          className="text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors flex items-center space-x-1 font-mono"
        >
          <span>View All Claims</span>
          <ArrowRight className="w-3 h-3" />
        </button>

        <span className="text-[10px] font-mono text-slate-400">ISO-20022 Compliant Schema</span>
      </div>
    </div>
  );
};
