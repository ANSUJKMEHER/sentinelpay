import React from 'react';
import { RotateCw } from 'lucide-react';
import { PolicyRule } from '../types';

interface PolicyRulesTabProps {
  rules: PolicyRule[];
  onRefresh: () => void;
}

export const PolicyRulesTab: React.FC<PolicyRulesTabProps> = ({ rules }) => {
  return (
    <div className="space-y-5 py-6">
      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="bg-white border border-slate-200/90 hover:border-slate-300 shadow-sm rounded-xl p-4.5 space-y-3 relative transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-slate-800 tracking-wider">
                {rule.rule_code}
              </span>
              <div className="flex items-center space-x-2 font-mono">
                <span className="text-[10px] text-slate-400">v{rule.version}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase ${
                    rule.is_active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {rule.is_active ? 'ACTIVE' : 'DISABLED'}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">{rule.name}</h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed font-normal">{rule.description}</p>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/80 font-mono text-[11px] space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-medium block mb-1 tracking-wider">
                Deterministic Parameters:
              </span>
              <pre className="text-slate-800 overflow-x-auto text-xs leading-relaxed">
                {JSON.stringify(rule.parameters, null, 2)}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
