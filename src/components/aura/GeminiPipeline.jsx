import { useEffect, useState } from "react";
import { ArrowRight, Brain, ChevronDown, MessageSquare, Repeat2, ShieldCheck, Sparkles, Workflow, Zap } from "lucide-react";
const MODELS = [
    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", tone: "balanced · 1.2s p95", note: "default workhorse" },
    { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", tone: "deep reasoning · 2.8s p95", note: "complex audits" },
    { id: "gemini-2.5-nano", label: "Gemini 2.5 Nano", tone: "edge · 0.4s p95", note: "micro replies" },
];
const STAGES = [
    { icon: MessageSquare, label: "Input Capture", detail: "prompt · sentiment probe", tone: "from-slate-500 to-slate-700" },
    { icon: ShieldCheck, label: "Aegis Sandbox", detail: "PII mask · injection scan", tone: "from-emerald-500 to-teal-500" },
    { icon: Brain, label: "Gemini Reasoning", detail: "tokenize · plan · respond", tone: "from-violet-500 to-fuchsia-500" },
    { icon: Workflow, label: "Multi Agent Fan Out", detail: "concierge · omni · aegis", tone: "from-rose-500 to-orange-500" },
    { icon: Repeat2, label: "Feedback Commit", detail: "memory · telemetry · trace", tone: "from-amber-500 to-yellow-500" },
];
export function GeminiPipeline() {
    const [model, setModel] = useState(MODELS[0]);
    const [open, setOpen] = useState(false);
    const [pulseStage, setPulseStage] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setPulseStage((s) => (s + 1) % STAGES.length), 1100);
        return () => clearInterval(t);
    }, []);
    return (<div className="rounded-2xl border border-violet-100 bg-white overflow-hidden shadow-luxe">
      <div className="px-5 py-3.5 border-b border-violet-100 flex items-center justify-between gap-3 bg-gradient-to-r from-violet-50/70 via-white to-rose-50/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-brand-grad text-white grid place-items-center shadow-sm shrink-0 relative">
            <Brain className="h-4.5 w-4.5"/>
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white animate-pulse"/>
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-bold tracking-tight">Gemini Reasoning Pipeline</div>
            <div className="text-[11px] text-slate-500 truncate">5 stage prompt routing · sandboxed locally · running</div>
          </div>
        </div>
        <div className="relative shrink-0">
          <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold bg-white ring-1 ring-violet-200 hover:ring-violet-400 hover:shadow-sm transition-all">
            <Sparkles className="h-3.5 w-3.5 text-violet-600"/>
            <span className="text-slate-800">{model.label}</span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}/>
          </button>
          {open && (<div className="absolute right-0 mt-1.5 w-60 rounded-xl bg-white ring-1 ring-violet-200 shadow-lg z-20 overflow-hidden animate-fade-in">
              {MODELS.map((m) => (<button key={m.id} onClick={() => { setModel(m); setOpen(false); }} className={`w-full text-left px-3 py-2 transition-all ${m.id === model.id ? "bg-violet-50" : "hover:bg-violet-50/60"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[12px] font-bold text-slate-800">{m.label}</div>
                    {m.id === model.id && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-violet-600 text-white font-bold">ACTIVE</span>}
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{m.tone}</div>
                  <div className="text-[10px] text-violet-600 mt-0.5 italic">{m.note}</div>
                </button>))}
            </div>)}
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-stretch gap-2">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const active = pulseStage === i;
            return (<div key={s.label} className="flex items-center gap-2 flex-1 min-w-[150px]">
                <div className={[
                    "flex-1 rounded-xl ring-1 bg-white p-3 transition-all duration-500 relative overflow-hidden",
                    active ? "ring-violet-300 shadow-md -translate-y-0.5" : "ring-violet-100",
                ].join(" ")}>
                  {active && <div className="absolute inset-0 animate-shimmer-band pointer-events-none"/>}
                  <div className="relative flex items-center gap-2 mb-1.5">
                    <div className={`h-7 w-7 rounded-lg bg-gradient-to-br ${s.tone} text-white grid place-items-center shadow-sm`}>
                      <Icon className="h-3.5 w-3.5"/>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-400">0{i + 1}</span>
                    {active && <span className="ml-auto text-[9px] font-bold text-emerald-600 uppercase tracking-wider">running</span>}
                  </div>
                  <div className="text-[12px] font-bold text-slate-800 leading-tight">{s.label}</div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{s.detail}</div>
                </div>
                {i < STAGES.length - 1 && (<ArrowRight className={`h-4 w-4 shrink-0 transition-colors ${pulseStage >= i && pulseStage <= i + 1 ? "text-violet-500" : "text-violet-300"}`}/>)}
              </div>);
        })}
        </div>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
          <Stat icon={Brain} label="Active Model" value={model.label} tone="violet"/>
          <Stat icon={Zap} label="Throughput" value={model.tone.split(" · ")[1] || model.tone} tone="rose"/>
          <Stat icon={ShieldCheck} label="Sandbox" value="Aegis Tier 1" tone="emerald"/>
          <Stat icon={Sparkles} label="Context" value="32k tokens" tone="amber"/>
        </div>
      </div>
    </div>);
}
function Stat({ icon: Icon, label, value, tone, }) {
    const tones = {
        violet: "bg-violet-50 ring-violet-200 text-violet-800",
        rose: "bg-rose-50 ring-rose-200 text-rose-800",
        emerald: "bg-emerald-50 ring-emerald-200 text-emerald-800",
        amber: "bg-amber-50 ring-amber-200 text-amber-800",
    };
    return (<div className={`rounded-lg ring-1 px-3 py-2 ${tones[tone]} flex items-center gap-2`}>
      <Icon className="h-3.5 w-3.5 shrink-0 opacity-80"/>
      <div className="min-w-0">
        <div className="text-[9.5px] uppercase tracking-[0.14em] opacity-70 font-bold">{label}</div>
        <div className="text-[12px] font-bold mt-0.5 truncate">{value}</div>
      </div>
    </div>);
}
