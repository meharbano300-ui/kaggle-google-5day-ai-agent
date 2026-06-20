import { CalendarClock, KeyRound, Receipt, ShieldAlert, Sparkles } from "lucide-react";
import { usePipeline } from "@/lib/pipeline-store";
const CARDS = [
    {
        icon: ShieldAlert,
        label: "Run Emergency Ledger Audit Sweep",
        detail: "scan 14d · flag anomalies",
        prompt: "Run an emergency ledger audit sweep across every cost center and surface anomalies",
        tone: "from-rose-500 to-orange-500",
        ring: "ring-rose-200",
    },
    {
        icon: CalendarClock,
        label: "Optimize Core Task Schedule Queue",
        detail: "rebuild deep-work blocks",
        prompt: "Optimize my core everyday task schedule queue and rebalance deep-work blocks",
        tone: "from-violet-500 to-fuchsia-500",
        ring: "ring-violet-200",
    },
    {
        icon: KeyRound,
        label: "Rotate Session Encryption Keys",
        detail: "mint fresh JWT · re-seal",
        prompt: "Rotate session encryption keys now and reseal the active vault",
        tone: "from-emerald-500 to-teal-500",
        ring: "ring-emerald-200",
    },
    {
        icon: Receipt,
        label: "Reconcile Outstanding Invoices",
        detail: "match payables · auto-tag",
        prompt: "Reconcile all outstanding invoices and tag the high-priority ones",
        tone: "from-amber-500 to-orange-500",
        ring: "ring-amber-200",
    },
];
export function MoreForYou() {
    const { triggerPrompt } = usePipeline();
    return (<div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-600"/>
          <div>
            <div className="text-sm font-bold tracking-tight">More For You</div>
            <div className="text-[11px] text-slate-500">contextual action recommendations</div>
          </div>
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-violet-600">live</span>
      </div>
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CARDS.map((c) => {
            const Icon = c.icon;
            return (<button key={c.label} onClick={() => triggerPrompt(c.prompt)} className={`group text-left rounded-xl ring-1 ring-slate-200 bg-white p-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}>
              <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${c.tone} text-white grid place-items-center shadow-sm ring-4 ${c.ring} ring-opacity-40`}>
                <Icon className="h-4 w-4"/>
              </div>
              <div className="mt-2 text-[12px] font-bold tracking-tight text-slate-900 leading-tight">{c.label}</div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">{c.detail}</div>
              <div className="mt-2 text-[10px] uppercase tracking-[0.14em] text-slate-400 group-hover:text-slate-700 transition-colors">
                Trigger →
              </div>
            </button>);
        })}
      </div>
    </div>);
}
