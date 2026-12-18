import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface ScientificDisclaimerBannerProps {
  specimen?: boolean;
}

export const ScientificDisclaimerBanner: React.FC<ScientificDisclaimerBannerProps> = ({
  specimen = false,
}) => {
  return (
    <div
      className={`border-b px-4 py-2 text-xs font-mono flex items-center justify-between z-50 sticky top-0 transition-colors ${
        specimen
          ? 'bg-[#F0EAD6] text-[#14120f] border-[#14120f]/20'
          : 'bg-slate-100 text-slate-800 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center w-full flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-bold border text-[10px] uppercase ${
            specimen
              ? 'bg-[#DBE9FA] text-[#14120f] border-[#1591EA]/40'
              : 'bg-sky-100 text-sky-900 border-sky-300'
          }`}
        >
          <ShieldAlert className={`w-3.5 h-3.5 ${specimen ? 'text-[#1591EA]' : 'text-sky-700'}`} />
          Research Prototype
        </span>
        <span className={`text-[11px] font-sans ${specimen ? 'text-[#14120f]/80' : 'text-slate-700'}`}>
          <strong>For Research Use Only (RUO)</strong> — Molecular signatures and in-silico binding scores are research estimates, not clinical diagnosis.
        </span>
      </div>
    </div>
  );
};
