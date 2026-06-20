import { useEffect, useRef, useState } from "react";
import { Activity, Cpu, ShieldCheck, Sparkles, Terminal, Trash2 } from "lucide-react";
import { usePipeline } from "@/lib/pipeline-store";
const AGENT_META = {
    concierge: { label: "Aura Concierge", icon: Sparkles, color: "text-violet-600" },
    omni: { label: "Omni Insights", icon: Cpu, color: "text-amber-600" },
    aegis: { label: "Aegis Guard", icon: ShieldCheck, color: "text-emerald-600" },
    system: { label: "System", icon: Terminal, color: "text-slate-500" },
};
const LEVEL_DOT = {
    info: "bg-sky-400",
    success: "bg-emerald-500",
    warn: "bg-amber-500",
    error: "bg-rose-500",
};
export function PipelinePanel() {
    const { logs, clear, telemetry } = usePipeline();
    const scrollRef = useRef(null);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    useEffect(() => {
        const el = scrollRef.current;
        if (el)
            el.scrollTop = el.scrollHeight;
    }, [logs]);
    return (<div className="sticky top-[88px] rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md shadow-[0_1px_0_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-slate-900 text-white grid place-items-center">
            <Terminal className="h-3.5 w-3.5"/>
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">Live Pipeline</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500">multi-agent monitor</div>
          </div>
        </div>
        <button onClick={clear} className="text-slate-400 hover:text-slate-700 transition-colors duration-300" aria-label="Clear pipeline">
          <Trash2 className="h-4 w-4"/>
        </button>
      </div>

      {/* Telemetry */}
      <div className="px-4 pt-3 pb-2 border-b border-slate-100 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-slate-500">
          <Activity className="h-3 w-3"/> Operational Telemetry
        </div>
        <TelemetryBar label="Concierge Memory Loop" color="from-violet-400 to-fuchsia-500" value={telemetry.conciergeMemory} display={`${telemetry.conciergeMemory.toFixed(1)}%`}/>
        <TelemetryBar label="Omni Throughput Window" color="from-amber-400 to-orange-500" value={Math.min(100, Math.max(0, 100 - (telemetry.omniLatencyMs - 800) / 10))} display={`${(telemetry.omniLatencyMs / 1000).toFixed(2)}s`}/>
        <TelemetryBar label="Aegis Policy Vectors" color="from-emerald-400 to-teal-500" value={telemetry.aegisCompliance} display={`${telemetry.aegisCompliance}% compliant`}/>
      </div>

      <div className="grid grid-cols-3 gap-1 px-3 pt-3 pb-2 border-b border-slate-100">
        {["concierge", "omni", "aegis"].map((a) => {
            const m = AGENT_META[a];
            const Icon = m.icon;
            return (<div key={a} className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-slate-50">
              <Icon className={`h-3.5 w-3.5 ${m.color}`}/>
              <div className="leading-none">
                <div className="text-[10px] font-semibold text-slate-700 truncate">{m.label.split(" ")[0]}</div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"/>
                  <span className="text-[9px] text-slate-500">online</span>
                </div>
              </div>
            </div>);
        })}
      </div>

      <div ref={scrollRef} className="h-[420px] overflow-y-auto px-3 py-3 font-mono text-[11.5px] leading-relaxed bg-gradient-to-b from-white to-slate-50/60">
        {logs.map((log) => {
            const meta = AGENT_META[log.agent];
            const Icon = meta.icon;
            return (<div key={log.id} className="group flex gap-2 py-1 border-b border-dashed border-slate-100 last:border-0">
              <span className={`mt-1 h-1.5 w-1.5 rounded-full ${LEVEL_DOT[log.level]} shrink-0`}/>
              <span className="text-slate-400 tabular-nums shrink-0" suppressHydrationWarning>
                {mounted ? new Date(log.ts).toLocaleTimeString([], { hour12: false }) : "--:--:--"}
              </span>
              <span className={`inline-flex items-center gap-1 shrink-0 ${meta.color}`}>
                <Icon className="h-3 w-3"/>
                <span className="font-semibold">[{meta.label.split(" ")[0]}]</span>
              </span>
              <span className="text-slate-700 break-words">{log.message}</span>
            </div>);
        })}
      </div>

      <div className="px-4 py-2.5 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>
          stream active
        </span>
        <span>{logs.length} events</span>
      </div>
    </div>);
}
function TelemetryBar({ label, color, value, display, }) {
    const pct = Math.min(100, Math.max(2, value));
    return (<div>
      <div className="flex items-center justify-between text-[10.5px]">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-mono tabular-nums text-slate-700">{display}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-500`} style={{ width: `${pct}%` }}/>
      </div>
    </div>);
}
