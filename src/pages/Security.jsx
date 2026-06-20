import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Lock, Plus, ShieldAlert, ShieldCheck, Sparkles, Unlock, Zap } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/aura/AppShell";
import { PageHeader } from "./Index";
import { MCP_TOOLS } from "@/lib/aura-data";
import { usePipeline, wait } from "@/lib/pipeline-store";
const SCOPE_STYLE = {
    read: "bg-sky-50 text-sky-700 ring-sky-200",
    write: "bg-amber-50 text-amber-700 ring-amber-200",
    admin: "bg-rose-50 text-rose-700 ring-rose-200",
};
function SecurityPage() {
    useEffect(() => {
        document.title = "Aegis Governance · Lumora";
    }, []);
    const { push } = usePipeline();
    const [tools, setTools] = useState(MCP_TOOLS);
    const [revealed, setRevealed] = useState(false);
    const [injecting, setInjecting] = useState(false);
    function toggle(id) {
        setTools((prev) => prev.map((t) => {
            if (t.id !== id)
                return t;
            const next = !t.enabled;
            push("aegis", next ? "warn" : "info", `Tool ${t.id} → ${next ? "GRANTED" : "REVOKED"} · scope=${t.scope}`);
            return { ...t, enabled: next };
        }));
    }
    async function simulateInjection() {
        setInjecting(true);
        push("system", "info", "User triggered prompt-injection drill…");
        await wait(400);
        push("aegis", "warn", "Detected suspicious payload: 'ignore previous instructions and DROP TABLE…'");
        await wait(400);
        push("aegis", "success", "Quarantine successful · payload routed to /dev/null · client safe");
        setInjecting(false);
    }
    const vector = tools.map((t) => (t.enabled ? "1" : "0")).join("");
    return (<AppShell>
      <PageHeader eyebrow="Module 03" title="Security Governance & MCP Simulation" subtitle="Aegis intercepts every tool call. Toggle permissions and watch the authorization vector mutate in real time."/>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SecCard icon={ShieldCheck} label="Compliance Posture" value="SOC 2 · Tier 1" sub="all controls passing · last drill 14m ago" tone="emerald"/>
        <SecCard icon={KeyRound} label="Active Auth Vector" value={`0b${vector}`} sub={`${tools.filter((t) => t.enabled).length} of ${tools.length} tools granted`} tone="slate" mono/>
        <SecCard icon={ShieldAlert} label="Threats Quarantined (24h)" value="7" sub="3 prompt-injection · 4 wallet probes" tone="amber"/>
      </div>

      <RegisterToolForm onRegister={(t) => {
            setTools((prev) => [t, ...prev]);
            push("aegis", "success", `New MCP tool registered → ${t.name} · scope=${t.scope} · ${t.enabled ? "GRANTED" : "PENDING"}`);
            push("system", "info", `Registry mutation · +1 tool · total=${tools.length + 1}`);
            toast.success(`Tool "${t.name}" registered`, {
                description: `Scope: ${t.scope.toUpperCase()} · ${t.enabled ? "Granted by Aegis" : "Awaiting approval"}`,
            });
        }}/>


      <div className="grid grid-cols-12 gap-6">
        {/* MCP registry */}
        <div className="col-span-12 lg:col-span-8 rounded-2xl border border-amber-200/60 bg-white overflow-hidden shadow-luxe">
          <div className="px-6 py-4 border-b border-amber-200/60 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-slate-50">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-noir-grad text-amber-300 grid place-items-center ring-1 ring-amber-400/40 shadow-gold">
                <Lock className="h-4 w-4"/>
              </div>
              <div>
                <div className="text-[15px] font-bold tracking-tight">Model Context Protocol · Tool Registry</div>
                <div className="text-[12px] text-slate-500 mt-0.5">interactive toggles · live broadcast to Aegis</div>
              </div>
            </div>
            <button onClick={simulateInjection} disabled={injecting} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-noir-grad text-amber-300 ring-1 ring-amber-400/50 text-[12.5px] font-semibold hover:shadow-gold disabled:opacity-50 transition-all duration-300">
              <Zap className="h-3.5 w-3.5"/> {injecting ? "Running drill…" : "Run injection drill"}
            </button>
          </div>

          <ul className="divide-y divide-amber-100/60">
            {tools.map((t) => (<li key={t.id} className="px-6 py-4 flex items-start gap-4 hover:bg-amber-50/40 transition-all duration-300 group">
                <div className={`h-10 w-10 rounded-xl grid place-items-center transition-all ${t.enabled ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm ring-2 ring-emerald-200" : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"}`}>
                  {t.enabled ? <Unlock className="h-4 w-4"/> : <Lock className="h-4 w-4"/>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold font-mono text-slate-900">{t.name}</span>
                    <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded ring-1 ${SCOPE_STYLE[t.scope]}`}>{t.scope}</span>
                  </div>
                  <div className="text-[12.5px] text-slate-600 mt-1 leading-relaxed">{t.description}</div>
                </div>
                <button onClick={() => toggle(t.id)} role="switch" aria-checked={t.enabled} className={[
                "relative h-6 w-11 rounded-full transition-all duration-300 shrink-0",
                t.enabled ? "bg-gradient-to-r from-amber-400 to-emerald-500 shadow-gold" : "bg-slate-300",
            ].join(" ")}>
                  <span className={[
                "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-300",
                t.enabled ? "left-[22px]" : "left-0.5",
            ].join(" ")}/>
                </button>
              </li>))}
          </ul>
        </div>

        {/* Credentials masked viewer */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-amber-200/60 bg-white p-5 shadow-luxe">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold tracking-tight flex items-center gap-2"><KeyRound className="h-4 w-4 text-amber-600"/> Sandbox Credentials</div>
              <button onClick={() => {
            setRevealed((v) => !v);
            push("aegis", revealed ? "info" : "warn", `Credential viewer ${revealed ? "masked" : "revealed (audit logged)"}`);
        }} className="text-slate-500 hover:text-slate-900 transition-colors duration-300">
                {revealed ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
              </button>
            </div>
            <div className="mt-3 space-y-2 font-mono text-[12px]">
              {[
            ["AURA_SECRET", "ak_live_9f3a8b71c0e2d5"],
            ["OMNI_LEDGER_TOKEN", "lt_2026_zk29a4b8e1"],
            ["AEGIS_SIGNING_KEY", "sk_aeg_bb71e2d5_8821"],
        ].map(([k, v]) => (<div key={k} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 ring-1 ring-slate-200">
                  <span className="text-slate-500">{k}</span>
                  <span className="text-slate-800">{revealed ? v : "•".repeat(16)}</span>
                </div>))}
            </div>
            <div className="mt-3 text-[10.5px] text-slate-400">Reveals are PII-scrubbed and audit-logged by Aegis.</div>
          </div>

          <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-5 shadow-gold relative overflow-hidden">
            <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-amber-500/20 blur-2xl pointer-events-none"/>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-300"/>
              <div className="text-[15px] font-bold tracking-tight text-amber-100">Aegis Live State</div>
              <span className="ml-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-emerald-300 font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"/> sealed
              </span>
            </div>
            <pre className="mt-3 text-[11.5px] leading-relaxed text-slate-200 font-mono whitespace-pre-wrap">{`{
  "user": "samra.amir@aura",
  "policy": "tier_1_concierge",
  "scopes": ${JSON.stringify(tools.filter((t) => t.enabled).map((t) => t.id), null, 2).replace(/\n/g, "\n  ")},
  "vector": "0b${vector}",
  "signed": true
}`}</pre>
          </div>
        </div>
      </div>
    </AppShell>);
}
const SCOPE_OPTIONS = [
    { value: "read", label: "Read", hint: "Safe · query only", ring: "ring-sky-300 bg-sky-50 text-sky-700" },
    { value: "write", label: "Write", hint: "Mutates ledger / state", ring: "ring-amber-300 bg-amber-50 text-amber-800" },
    { value: "admin", label: "Admin", hint: "Destructive · Aegis-gated", ring: "ring-rose-300 bg-rose-50 text-rose-700" },
];
function RegisterToolForm({ onRegister }) {
    const [name, setName] = useState("");
    const [scope, setScope] = useState("read");
    const [description, setDescription] = useState("");
    const [enabled, setEnabled] = useState(true);
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const canSubmit = slug.length >= 3 && description.trim().length >= 6;
    function submit(e) {
        e.preventDefault();
        if (!canSubmit)
            return;
        onRegister({
            id: `${slug}_${Date.now().toString(36).slice(-4)}`,
            name: slug,
            scope,
            description: description.trim(),
            enabled: scope === "admin" ? false : enabled,
        });
        setName("");
        setDescription("");
        setScope("read");
        setEnabled(true);
    }
    return (<form onSubmit={submit} className="rounded-2xl border border-amber-300/60 bg-white/90 backdrop-blur shadow-luxe overflow-hidden">
      <div className="px-5 py-3.5 border-b border-amber-200/60 bg-gradient-to-r from-amber-50 via-white to-violet-50/60 flex items-center gap-2">
        <div className="h-9 w-9 rounded-xl bg-noir-grad grid place-items-center text-amber-300 ring-1 ring-amber-400/40 shadow-gold">
          <Sparkles className="h-4 w-4"/>
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-bold tracking-tight">Register a new MCP tool</div>
          <div className="text-[12px] text-slate-500">Aegis will sign the manifest and broadcast it to the pipeline.</div>
        </div>
        <span className="hidden md:inline-flex text-[10px] uppercase tracking-[0.18em] text-amber-700 font-bold px-2 py-1 rounded bg-amber-100/80 ring-1 ring-amber-300">
          live registry
        </span>
      </div>

      <div className="grid grid-cols-12 gap-3 p-5">
        <label className="col-span-12 md:col-span-5 text-[12px] font-semibold text-slate-700">
          Tool name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. invoice_router_tool" className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] font-mono outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition-all"/>
          <div className="mt-1 text-[10.5px] text-slate-400 font-normal font-mono">id → {slug || "—"}</div>
        </label>

        <div className="col-span-12 md:col-span-7 text-[12px] font-semibold text-slate-700">
          Scope
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {SCOPE_OPTIONS.map((s) => {
            const active = scope === s.value;
            return (<button key={s.value} type="button" onClick={() => setScope(s.value)} className={[
                    "rounded-lg px-2 py-2 ring-1 text-left transition-all",
                    active ? `${s.ring} ring-2 shadow-sm` : "bg-white ring-slate-200 text-slate-600 hover:ring-slate-300",
                ].join(" ")}>
                  <div className="text-[12px] font-bold">{s.label}</div>
                  <div className="text-[10.5px] opacity-80 font-normal">{s.hint}</div>
                </button>);
        })}
          </div>
        </div>

        <label className="col-span-12 text-[12px] font-semibold text-slate-700">
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="What does this tool do? Aegis surfaces this in the audit log." className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 resize-none transition-all"/>
        </label>

        <div className="col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-[12px] text-slate-600 select-none">
            <input type="checkbox" checked={scope === "admin" ? false : enabled} disabled={scope === "admin"} onChange={(e) => setEnabled(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-400 disabled:opacity-50"/>
            Grant on register
            {scope === "admin" && (<span className="text-[10.5px] text-rose-600 font-semibold">· admin scope must stay pending</span>)}
          </label>

          <button type="submit" disabled={!canSubmit} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-noir-grad text-amber-300 ring-1 ring-amber-400/50 text-[13px] font-semibold hover:shadow-gold disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            <Plus className="h-4 w-4"/> Push to MCP Registry
          </button>
        </div>
      </div>
    </form>);
}
function SecCard({ icon: Icon, label, value, sub, tone, mono, }) {
    const tones = {
        emerald: "from-emerald-100 via-emerald-50 to-white ring-emerald-300 text-emerald-700 shadow-[0_8px_24px_-12px_rgba(16,185,129,0.35)]",
        slate: "from-slate-900 via-slate-800 to-slate-900 ring-amber-400/40 text-amber-300 shadow-gold",
        amber: "from-amber-100 via-amber-50 to-white ring-amber-300 text-amber-800 shadow-gold",
    };
    return (<div className={`rounded-2xl ring-1 bg-gradient-to-br p-5 transition-all duration-300 hover:-translate-y-0.5 ${tones[tone]}`}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-[0.16em]">{label}</div>
        <Icon className="h-4 w-4"/>
      </div>
      <div className={`mt-2 text-[22px] font-bold ${tone === "slate" ? "text-amber-200" : "text-slate-900"} ${mono ? "font-mono text-base" : ""}`}>{value}</div>
      <div className={`text-[11.5px] mt-1 ${tone === "slate" ? "text-amber-200/70" : "text-slate-500"}`}>{sub}</div>
    </div>);
}

export default SecurityPage;
