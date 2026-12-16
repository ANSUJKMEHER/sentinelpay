import React, { useEffect, useState } from 'react';
import {
  Bot,
  Eye,
  FilePlus,
  Grid,
  List,
  Play,
  Receipt,
  RotateCw,
} from 'lucide-react';
import { Dispute, TimelineEntry, Transaction } from '../types';

interface DisputesTabProps {
  disputes: Dispute[];
  transactions: Transaction[];
  onTriggerInvestigation: (disputeId: string) => Promise<any>;
  onCreateDispute: (payload: {
    transaction_id: string;
    dispute_type: string;
    disputed_amount: number;
    claim_reason: string;
  }) => Promise<any>;
  onRefresh: () => void;
}

export const DisputesTab: React.FC<DisputesTabProps> = ({
  disputes,
  transactions,
  onTriggerInvestigation,
  onCreateDispute,
  onRefresh,
}) => {
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [investigatingId, setInvestigatingId] = useState<string | null>(null);
  const [liveTimeline, setLiveTimeline] = useState<TimelineEntry[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [filterType, setFilterType] = useState<string>('all');

  // Form State
  const [formTxId, setFormTxId] = useState(transactions[0]?.id || '');
  const [formType, setFormType] = useState('goods_not_received');
  const [formAmount, setFormAmount] = useState(transactions[0] ? String(transactions[0].amount) : '750');
  const [formReason, setFormReason] = useState('Customer claims package was marked delivered but not received.');

  // Keep selected transaction in sync when persona or transactions change
  useEffect(() => {
    if (transactions.length > 0 && !transactions.some((t) => t.id === formTxId)) {
      setFormTxId(transactions[0].id);
      setFormAmount(String(transactions[0].amount));
    }
  }, [transactions, formTxId]);

  const handleRunInvestigation = async (disputeId: string) => {
    setInvestigatingId(disputeId);
    try {
      const res = await onTriggerInvestigation(disputeId);
      if (res.timeline) {
        setLiveTimeline(res.timeline);
      }
      onRefresh();
    } catch (err: any) {
      alert(`Investigation failed: ${err.message}`);
    } finally {
      setInvestigatingId(null);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onCreateDispute({
        transaction_id: formTxId,
        dispute_type: formType,
        disputed_amount: parseFloat(formAmount),
        claim_reason: formReason,
      });
      setShowCreateModal(false);
      onRefresh();
    } catch (err: any) {
      alert(`Error creating dispute: ${err.message}`);
    }
  };

  const filteredDisputes = disputes.filter((d) => {
    if (filterType === 'auto') return d.policy_verdict === 'AUTO_APPROVED' || d.status === 'RESOLVED_REFUNDED';
    if (filterType === 'hil') return d.human_required || d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL';
    if (filterType === 'rejected') return d.policy_verdict === 'POLICY_REJECTED' || d.status === 'RESOLVED_REJECTED' || d.status === 'FAILED';
    if (filterType === 'intake') return d.status === 'INTAKE';
    return true;
  });

  return (
    <div className="space-y-6 py-6 pb-28">
      {/* Header & Controls Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight font-sans">
              Disputes &amp; Claims Engine
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200">
              {disputes.length} REGISTERED
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-normal">
            Decoupled multi-agent lifecycle &bull; LangGraph intake &bull; Heuristic homoglyph scrubber &bull; Pure-Python boundary
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* View Mode Toggle */}
          <div className="bg-white border border-slate-200 rounded-lg p-0.5 flex items-center space-x-0.5 shadow-sm">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded text-xs transition-colors ${
                viewMode === 'cards' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Grid Card View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded text-xs transition-colors ${
                viewMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={onRefresh}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-900 text-xs cursor-pointer transition-colors shadow-sm"
            title="Refresh disputes"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium cursor-pointer transition-colors shadow-sm"
          >
            <FilePlus className="w-3.5 h-3.5" />
            <span>File New Dispute</span>
          </button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-slate-500 text-[11px] uppercase font-mono mr-1 tracking-wider">Filter:</span>
        <button
          onClick={() => setFilterType('all')}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filterType === 'all'
              ? 'bg-slate-900 text-white border border-slate-900'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          All ({disputes.length})
        </button>
        <button
          onClick={() => setFilterType('auto')}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filterType === 'auto'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Auto-Approved ({disputes.filter((d) => d.policy_verdict === 'AUTO_APPROVED' || d.status === 'RESOLVED_REFUNDED').length})
        </button>
        <button
          onClick={() => setFilterType('hil')}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filterType === 'hil'
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          HIL Queue ({disputes.filter((d) => d.human_required || d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL').length})
        </button>
        <button
          onClick={() => setFilterType('rejected')}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filterType === 'rejected'
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Rejected / Failed ({disputes.filter((d) => d.policy_verdict === 'POLICY_REJECTED' || d.status === 'RESOLVED_REJECTED' || d.status === 'FAILED').length})
        </button>
        <button
          onClick={() => setFilterType('intake')}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            filterType === 'intake'
              ? 'bg-slate-900 text-white border border-slate-900'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Intake ({disputes.filter((d) => d.status === 'INTAKE').length})
        </button>
      </div>

      {/* Main View: Cards Grid or Table */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredDisputes.length === 0 ? (
            <div className="col-span-full sleek-panel rounded-xl p-12 text-center space-y-3">
              <Receipt className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-500">No disputes match the selected filter criteria.</p>
            </div>
          ) : (
            filteredDisputes.map((d) => {
              const isAuto = d.policy_verdict === 'AUTO_APPROVED' || d.status === 'RESOLVED_REFUNDED';
              const isHIL = d.human_required || d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL';
              const isRejected = d.policy_verdict === 'POLICY_REJECTED' || d.status === 'RESOLVED_REJECTED' || d.status === 'FAILED';

              return (
                <div
                  key={d.id}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4.5 space-y-3 relative flex flex-col justify-between transition-colors group"
                >
                  <div>
                    {/* Header: ID, Badge */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-semibold text-slate-900 tracking-tight">
                        {d.id}
                      </span>
                      <div>
                        {isAuto && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            AUTO_APPROVED
                          </span>
                        )}
                        {isHIL && !isAuto && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            HUMAN_REQ
                          </span>
                        )}
                        {isRejected && !isAuto && !isHIL && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-rose-50 text-rose-700 border border-rose-200">
                            {d.policy_verdict || d.status}
                          </span>
                        )}
                        {!isAuto && !isHIL && !isRejected && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200">
                            {d.status}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dispute Type & Amount */}
                    <div className="flex items-baseline justify-between py-2 border-b border-slate-100">
                      <span className="text-xs text-slate-600 font-medium capitalize">
                        {d.dispute_type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-base font-semibold text-slate-900 font-mono tabular-nums">
                        ₹{d.disputed_amount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] py-2.5 text-slate-600">
                      <div>
                        <span className="text-[10px] uppercase font-mono block text-slate-400 tracking-wider">Transaction</span>
                        <span className="font-mono text-slate-800">{d.transaction_id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono block text-slate-400 tracking-wider">Merchant</span>
                        <span className="text-slate-800 truncate block">{d.merchant_id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono block text-slate-400 tracking-wider">AI Confidence</span>
                        {d.ai_confidence !== undefined && d.ai_confidence !== null ? (
                          <div className="flex items-center space-x-1.5 mt-0.5">
                            <div className="w-14 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-slate-700 rounded-full"
                                style={{ width: `${d.ai_confidence * 100}%` }}
                              />
                            </div>
                            <span className="font-mono text-[10px] text-slate-600 tabular-nums">
                              {(d.ai_confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-[10px] text-slate-400">Pending</span>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono block text-slate-400 tracking-wider">Current Stage</span>
                        <span className="font-mono text-[10px] text-slate-800 font-medium">{d.current_stage}</span>
                      </div>
                    </div>

                    {/* AI Recommendation Pill */}
                    {d.ai_recommendation && (
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-700 flex items-start space-x-2">
                        <Bot className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                        <span className="line-clamp-2">{d.ai_recommendation}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-3 hairline-t flex items-center justify-between">
                    <button
                      onClick={() => setSelectedDispute(d)}
                      className="px-2.5 py-1 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200 transition-colors flex items-center space-x-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Inspect Context</span>
                    </button>

                    {d.status === 'INTAKE' && (
                      <button
                        onClick={() => handleRunInvestigation(d.id)}
                        disabled={investigatingId === d.id}
                        className="px-3 py-1 rounded-md bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium transition-colors flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>{investigatingId === d.id ? 'Running...' : 'Run Agents'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Elevated Table View */
        <div className="sleek-panel rounded-xl overflow-hidden border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-medium">Dispute ID</th>
                  <th className="px-4 py-3 font-medium">Transaction</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">AI Rec</th>
                  <th className="px-4 py-3 font-medium">Policy Verdict</th>
                  <th className="px-4 py-3 font-medium">Stage</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDisputes.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                      No disputes match this criteria.
                    </td>
                  </tr>
                ) : (
                  filteredDisputes.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-slate-900">{d.id}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{d.transaction_id}</td>
                      <td className="px-4 py-3 capitalize text-slate-700">{d.dispute_type.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 font-mono tabular-nums">
                        ₹{d.disputed_amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                        {d.ai_recommendation ? d.ai_recommendation : 'Pending'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                            d.policy_verdict === 'AUTO_APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : d.policy_verdict === 'POLICY_REJECTED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {d.policy_verdict || 'NOT_EVALUATED'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600">{d.current_stage}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedDispute(d)}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer transition-colors"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Live Agent Execution Timeline Drawer */}
      {liveTimeline.length > 0 && (
        <div className="sleek-panel rounded-xl p-5 space-y-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 font-mono uppercase tracking-wider">
                  LangGraph Multi-Agent Execution Trace
                </h3>
                <p className="text-[11px] text-slate-500">Deterministic checkpointer persistence &amp; state handoff</p>
              </div>
            </div>
            <button
              onClick={() => setLiveTimeline([])}
              className="text-xs text-slate-600 hover:text-slate-900 cursor-pointer px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Dismiss
            </button>
          </div>

          <div className="space-y-2.5 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-200">
            {liveTimeline.map((item, index) => (
              <div key={index} className="flex items-start space-x-3.5 relative">
                <div className="w-7 h-7 rounded-full bg-white border border-slate-300 flex items-center justify-center shrink-0 text-slate-700 text-[11px] font-mono font-medium z-10 shadow-sm">
                  {index + 1}
                </div>
                <div className="flex-1 bg-slate-50 rounded-lg p-3 border border-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900 font-mono text-[11px] uppercase tracking-wider">
                      {item.stage} &bull; {item.agent}
                    </span>
                    <span className="font-mono text-slate-400 text-[10px]">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{item.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dispute Details Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
              <div>
                <span className="text-xs font-mono text-slate-500 font-medium">{selectedDispute.id}</span>
                <h3 className="text-base font-semibold text-slate-900">Dispute Context &amp; Multi-Agent Findings</h3>
              </div>
              <button
                onClick={() => setSelectedDispute(null)}
                className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer text-sm"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Transaction ID</span>
                <p className="font-mono text-slate-900 font-medium">{selectedDispute.transaction_id}</p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Disputed Amount</span>
                <p className="text-slate-900 font-mono font-semibold text-sm tabular-nums">
                  ₹{selectedDispute.disputed_amount.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">AI Recommendation (Probabilistic)</span>
                <p className="font-medium text-slate-800 font-mono text-xs">
                  {selectedDispute.ai_recommendation || 'Pending Evaluation'}
                </p>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Policy Verdict (Deterministic)</span>
                <p className="font-medium text-slate-900 font-mono text-xs">
                  {selectedDispute.policy_verdict || 'Pending Gate'}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="font-mono text-[10px] uppercase font-medium text-slate-500 tracking-wider">
                Policy Engine Reasoning &amp; Citations:
              </span>
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-slate-700 font-mono text-xs leading-relaxed">
                {selectedDispute.policy_reason || 'No deterministic policy reason recorded.'}
              </div>
            </div>

            {/* Evidence Security & OCR Verification Card */}
            <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase font-medium text-slate-500 tracking-wider">
                  Evidentiary OCR &amp; Document Integrity:
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-normal bg-white text-slate-600 border border-slate-200">
                  Untrusted Input Tagged
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Uploaded PDFs, receipts, and OCR extractions are treated as untrusted inputs. Heuristic prompt-injection screening and Unicode confusable canonicalization are applied before policy evaluation.
              </p>
              {selectedDispute.policy_reason &&
                (selectedDispute.policy_reason.includes('adversarial') ||
                  selectedDispute.policy_reason.includes('injection')) && (
                  <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono">
                    &bull; Warning: Adversarial injection payload detected in evidentiary text. Document authenticity score penalized.
                  </div>
                )}
            </div>

            {selectedDispute.final_resolution && (
              <div className="space-y-1 text-xs bg-emerald-50/70 p-3.5 rounded-lg border border-emerald-200">
                <span className="font-mono text-[10px] font-medium text-emerald-700 uppercase tracking-wider">
                  Execution / Final Settlement Resolution:
                </span>
                <p className="text-slate-900 font-mono font-medium">{selectedDispute.final_resolution}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedDispute(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File New Dispute Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 font-mono uppercase tracking-wider">File FinTech Dispute</h3>
                <p className="text-[11px] text-slate-500">Ingest claim into LangGraph multi-agent pipeline</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer text-sm"
              >
                &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-1">Target Transaction</label>
                <select
                  value={formTxId}
                  onChange={(e) => {
                    setFormTxId(e.target.value);
                    const tx = transactions.find((t) => t.id === e.target.value);
                    if (tx) setFormAmount(String(tx.amount));
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-slate-500 font-mono text-xs"
                >
                  {transactions.map((t) => (
                    <option key={t.id} value={t.id} className="bg-white">
                      {t.id} &bull; ₹{t.amount} ({t.merchant_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-1">Dispute Category</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-slate-500 text-xs"
                >
                  <option value="goods_not_received" className="bg-white">Goods Not Received</option>
                  <option value="unauthorized_transaction" className="bg-white">Unauthorized Transaction</option>
                  <option value="duplicate_charge" className="bg-white">Duplicate Charge</option>
                  <option value="defective_item" className="bg-white">Defective / Damaged Item</option>
                  <option value="subscription_cancelled" className="bg-white">Subscription Cancelled</option>
                  <option value="fraudulent_merchant" className="bg-white">Fraudulent Merchant</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-1">Claim Amount (INR ₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-slate-500 font-mono font-medium text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-1">Customer Claim Reason</label>
                <textarea
                  rows={3}
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-slate-500 text-xs"
                  required
                />
                <span className="text-[10px] text-slate-500 font-mono block mt-1">
                  &bull; Scanned automatically by Prompt Injection Shield and Luhn PII Masker.
                </span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium cursor-pointer transition-colors shadow-sm"
              >
                Submit Claim
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
