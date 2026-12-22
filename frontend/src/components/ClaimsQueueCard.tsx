import React from 'react';
import { ArrowRight, Receipt } from 'lucide-react';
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
  const getVerdictBadge = (d: Dispute) => {
    if (d.status === 'RESOLVED_REFUNDED') {
      if (d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL' || d.human_required) {
        return (
          <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
            Human Approved
          </span>
        );
      }
      return (
        <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
          Auto Approved
        </span>
      );
    }
    if (d.human_required || d.policy_verdict === 'REQUIRES_HUMAN_APPROVAL') {
      return (
        <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
          Pending Approval
        </span>
      );
    }
    if (d.policy_verdict === 'POLICY_REJECTED' || d.status === 'RESOLVED_REJECTED' || d.status === 'FAILED') {
      return (
        <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-medium">
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-block whitespace-nowrap px-2 py-0.5 rounded bg-[#f1f5f9] text-[#425466] text-[11px] font-medium">
        {d.status}
      </span>
    );
  };

  return (
    <div className="bg-white border border-[#e3e8ee] rounded-lg overflow-hidden flex flex-col justify-between">
      <div className="px-5 py-4 border-b border-[#e3e8ee] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#0a2540]">Recent Disputes</h3>
          <p className="text-xs text-[#697386] mt-0.5">
            Latest claims processed through the policy and settlement pipeline
          </p>
        </div>
        <button
          onClick={() => onNavigate('disputes')}
          className="text-xs font-medium text-[#2563eb] hover:text-[#1d4ed8] inline-flex items-center space-x-1 cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {disputes.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-[#f6f8fa] border border-[#e3e8ee] flex items-center justify-center mx-auto text-[#697386]">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#0a2540]">No disputes recorded yet</p>
            <p className="text-xs text-[#697386] mt-0.5">
              Simulate a sample claim or file one from the Transactions ledger.
            </p>
          </div>
          <div className="flex items-center justify-center space-x-2 pt-1">
            <button
              onClick={() => onRunQuickDemo('auto')}
              className="px-3 py-1.5 rounded-md bg-[#0a2540] hover:bg-[#1a3a5c] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Simulate Claim (₹150)
            </button>
            <button
              onClick={() => onRunQuickDemo('high_val')}
              className="px-3 py-1.5 rounded-md bg-white hover:bg-[#f6f8fa] text-[#0a2540] border border-[#e3e8ee] text-xs font-medium transition-colors cursor-pointer"
            >
              Simulate Escalation (₹25k)
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f6f8fa] text-[#697386] border-b border-[#e3e8ee] text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-2.5 font-medium">Dispute</th>
                <th className="px-3 py-2.5 font-medium">Merchant</th>
                <th className="px-3 py-2.5 font-medium">Amount</th>
                <th className="px-3 py-2.5 font-medium">Decision</th>
                <th className="px-4 py-2.5 font-medium text-right">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e8ee]">
              {disputes.slice(0, 6).map((d) => (
                <tr
                  key={d.id}
                  onClick={() => onNavigate('disputes')}
                  className="hover:bg-[#f6f8fa] transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#0a2540] whitespace-nowrap">{d.id}</div>
                    <div className="text-[11px] text-[#697386] capitalize whitespace-nowrap">
                      {d.dispute_type.replace(/_/g, ' ')}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[#425466] whitespace-nowrap">{d.merchant_id}</td>
                  <td className="px-3 py-3 font-mono font-semibold text-[#0a2540] tabular-nums whitespace-nowrap">
                    ₹{d.disputed_amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-3 py-3">{getVerdictBadge(d)}</td>
                  <td className="px-4 py-3 text-right font-mono text-[11px] text-[#697386] whitespace-nowrap">
                    {d.current_stage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
