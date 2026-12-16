import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  RotateCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { AuditLogItem } from '../types';

interface AuditLedgerTabProps {
  logs: AuditLogItem[];
  isChainIntact: boolean;
  onVerifyChain: () => Promise<any>;
  onRefresh: () => void;
}

export const AuditLedgerTab: React.FC<AuditLedgerTabProps> = ({
  logs,
  isChainIntact,
  onVerifyChain,
  onRefresh,
}) => {
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const res = await onVerifyChain();
      if (res.chain_intact) {
        setVerifyResult(`Cryptographic chain verified intact: ${res.total_records_verified} blocks validated from genesis.`);
      } else {
        setVerifyResult(`Chain verification failed: ${res.message}`);
      }
    } catch (err: any) {
      setVerifyResult(`Verification error: ${err.message}`);
    } finally {
      setVerifying(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6 py-6 pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight font-sans">
              Tamper-Evident Audit Ledger
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              SHA-256 HASH CHAIN
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically linked immutable log with PostgreSQL transaction-scoped advisory locks and zero hash forks.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{verifying ? 'Auditing Blocks...' : 'Verify Cryptographic Chain'}</span>
          </button>
          <button
            onClick={onRefresh}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-900 text-xs cursor-pointer transition-colors shadow-sm"
            title="Refresh Ledger"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Verification Status Banner */}
      <div
        className={`rounded-xl p-4 border flex items-center justify-between ${
          isChainIntact ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-200 bg-rose-50/70'
        }`}
      >
        <div className="flex items-center space-x-3">
          {isChainIntact ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <div>
            <h3 className="text-xs font-semibold text-slate-900 font-mono uppercase tracking-wider">
              {isChainIntact ? 'Cryptographic Hash-Chain Intact' : 'Tampering Detected'}
            </h3>
            <p className="text-[11px] text-slate-600">
              {verifyResult ||
                (isChainIntact
                  ? 'All block hashes mathematically match SHA-256(prev_hash | event_data). Advisory lock pg_advisory_xact_lock(89472918471) active.'
                  : 'Hash discrepancy detected in immutable ledger sequence!')}
            </p>
          </div>
        </div>

        <div className="text-right font-mono text-[11px]">
          <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Blocks Loaded</span>
          <span className="text-slate-900 font-semibold">{logs.length} Blocks</span>
        </div>
      </div>

      {/* Audit Blocks Timeline */}
      <div className="space-y-2.5">
        {logs.length === 0 ? (
          <div className="sleek-panel rounded-xl p-12 text-center text-slate-500 text-xs">
            No audit records found in database (or role lacks global audit permissions).
          </div>
        ) : (
          logs.map((log, index) => (
            <div
              key={log.id}
              className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4 space-y-2.5 relative transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-medium">
                    #{(log as any).sequence_id ?? logs.length - index}
                  </span>
                  <span className="text-xs font-medium text-slate-900 font-mono">{log.event_type}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Trace: {log.trace_id}</span>
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>

              {/* Hashes Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                  <div className="space-y-0.5 truncate">
                    <span className="text-[9px] uppercase text-slate-400 block tracking-wider">Previous Block Hash</span>
                    <span className="text-slate-600 truncate block text-[10px]">{log.prev_hash}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(log.prev_hash)}
                    title="Copy hash"
                    className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                  <div className="space-y-0.5 truncate">
                    <span className="text-[9px] uppercase text-slate-400 block tracking-wider">Current Block Hash</span>
                    <span className="text-slate-800 truncate block text-[10px]">{log.current_hash}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(log.current_hash)}
                    title="Copy hash"
                    className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Event Payload */}
              <div className="bg-slate-50/70 p-2 rounded-lg border border-slate-100 text-[10px] font-mono text-slate-600 truncate">
                <span className="text-slate-400 uppercase mr-2 tracking-wider">Payload:</span>
                <span>{log.event_payload}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
