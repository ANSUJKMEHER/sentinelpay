import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCw,
  Search,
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
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

  const copyToClipboard = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const formatPayload = (raw: string) => {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      log.event_type.toLowerCase().includes(q) ||
      log.trace_id.toLowerCase().includes(q) ||
      log.actor_id.toLowerCase().includes(q) ||
      log.event_payload.toLowerCase().includes(q)
    );
  });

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter event, trace, actor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 w-52 font-sans shadow-sm"
            />
          </div>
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
          <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Blocks Shown</span>
          <span className="text-slate-900 font-semibold">{filteredLogs.length} / {logs.length}</span>
        </div>
      </div>

      {/* Audit Blocks Timeline */}
      <div className="space-y-2.5">
        {filteredLogs.length === 0 ? (
          <div className="sleek-panel rounded-xl p-12 text-center text-slate-500 text-xs">
            No matching audit records found (or active role lacks global audit permissions).
          </div>
        ) : (
          filteredLogs.map((log, index) => {
            const isExpanded = expandedId === log.id;
            const isSecurityEvent = log.event_type.includes('SECURITY_ALERT');

            return (
              <div
                key={log.id}
                className={`bg-white border shadow-sm rounded-xl p-4 space-y-2.5 relative transition-colors ${
                  isSecurityEvent
                    ? 'border-rose-200 hover:border-rose-300'
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-medium">
                      #{(log as any).sequence_id ?? filteredLogs.length - index}
                    </span>
                    <span
                      className={`text-xs font-medium font-mono ${
                        isSecurityEvent ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {log.event_type}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">Actor: {log.actor_id}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Trace: {log.trace_id}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : log.id)}
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                      title={isExpanded ? 'Collapse payload' : 'Expand JSON payload'}
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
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
                      onClick={() => copyToClipboard(`${log.id}-prev`, log.prev_hash)}
                      title="Copy hash"
                      className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      {copiedKey === `${log.id}-prev` ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 flex items-center justify-between">
                    <div className="space-y-0.5 truncate">
                      <span className="text-[9px] uppercase text-slate-400 block tracking-wider">Current Block Hash</span>
                      <span className="text-slate-800 truncate block text-[10px]">{log.current_hash}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(`${log.id}-curr`, log.current_hash)}
                      title="Copy hash"
                      className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      {copiedKey === `${log.id}-curr` ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Event Payload */}
                {isExpanded ? (
                  <pre className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-[11px] font-mono text-slate-800 overflow-x-auto leading-relaxed">
                    {formatPayload(log.event_payload)}
                  </pre>
                ) : (
                  <div
                    onClick={() => setExpandedId(log.id)}
                    className="bg-slate-50/70 hover:bg-slate-100/80 p-2 rounded-lg border border-slate-100 text-[10px] font-mono text-slate-600 truncate cursor-pointer transition-colors"
                  >
                    <span className="text-slate-400 uppercase mr-2 tracking-wider">Payload:</span>
                    <span>{log.event_payload}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
