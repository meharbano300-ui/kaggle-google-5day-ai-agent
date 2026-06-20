import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, CircleDollarSign, FileText, KeyRound, Lock, Send, ShieldCheck, Sparkles, Terminal, Wand2, Wine, } from "lucide-react";
import { AppShell } from "@/components/aura/AppShell";
import { AssetMap } from "@/components/aura/AssetMap";
import { GeminiPipeline } from "@/components/aura/GeminiPipeline";
import { MoreForYou } from "@/components/aura/MoreForYou";
import { ReceiptModal } from "@/components/aura/ReceiptModal";
import { PRODUCTS } from "@/lib/aura-data";
import { usePipeline, wait } from "@/lib/pipeline-store";
import { classify, gauge, makeAegisReply, makeConciergeReply, makeMicroReply, makeOmniReply, } from "@/lib/agent-engine";
function Index() {
    useEffect(() => {
        document.title = "Lumora · Concierge Intelligence";
    }, []);
    const { push, bumpTokens, addExpense, pushSec, adminMode, pendingPrompt, consumePrompt } = usePipeline();
    const [messages, setMessages] = useState([
        {
            id: "m_seed_1",
            agent: "concierge",
            meta: "warmth 0.92 · tone: playful-professional",
            opener: "Hi Samra, Aura here. The vault is pre warmed, Omni is sharpening pencils, and Aegis is being quietly menacing. Where shall we start?",
            schedule: [
                { time: "Now", task: "Tell me what you want from today" },
                { time: "Anytime", task: "Drop a product card on me · I will triage it" },
                { time: "Whenever", task: "Ask for a schedule, an audit, or a gossip tier brief" },
            ],
            closer: "I rotate jokes, scopes, and tokens, never on a loop. Try me twice.",
        },
    ]);
    const [input, setInput] = useState("");
    const [working, setWorking] = useState(false);
    const [receipt, setReceipt] = useState(null);
    const endRef = useRef(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
    // Orchestrated 3-agent response chain — each agent computes a fresh,
    // unique payload for every query. No template repeats until the pool
    // is exhausted (then it reshuffles).
    async function runAgentChain(prompt, product) {
        setWorking(true);
        const intent = product ? "product" : classify(prompt);
        const complexity = product ? "standard" : gauge(prompt);
        const stamp = Date.now().toString(36);
        push("system", "info", `Pipeline trigger · intent=${intent} · complexity=${complexity} · "${prompt.slice(0, 48)}${prompt.length > 48 ? "…" : ""}"`);
        bumpTokens(complexity === "micro" ? 6 : 34);
        // ── MICRO short-circuit — pleasantries get a single-line reply ──
        if (complexity === "micro") {
            push("concierge", "info", "Concierge_Core → micro_greeting (single-line)…");
            await wait(220);
            const micro = makeMicroReply();
            setMessages((m) => [
                ...m,
                { id: `m_${stamp}_micro`, agent: "concierge-micro", reply: micro },
            ]);
            push("concierge", "success", `Micro reply · mood=${micro.mood}`);
            bumpTokens(22);
            setWorking(false);
            return;
        }
        // ── 1. Aura Concierge ──────────────────────────────────────────
        push("concierge", "info", "Concierge_Core → sentiment_probe + schedule_synth…");
        await wait(480);
        const cReply = makeConciergeReply(prompt, intent, complexity);
        setMessages((m) => [
            ...m,
            {
                id: `m_${stamp}_a`,
                agent: "concierge",
                meta: `intent=${intent} · complexity=${complexity} · warmth ${cReply.warmth.toFixed(2)}`,
                opener: cReply.opener,
                schedule: cReply.schedule,
                closer: cReply.closer,
                complexity,
                badges: cReply.badges,
                flow: cReply.flow,
            },
        ]);
        push("concierge", "success", `Schedule synthesized · ${cReply.schedule.length} blocks${complexity === "macro" ? " + flowchart" : ""}`);
        bumpTokens(complexity === "macro" ? 188 : 124);
        // ── 2. Omni Insights ───────────────────────────────────────────
        await wait(complexity === "macro" ? 620 : 540);
        push("omni", "info", "Omni_Insights → burn_vector + ledger.append…");
        await wait(360);
        const oReply = makeOmniReply(prompt, intent, complexity);
        addExpense(oReply.newExpense);
        setMessages((m) => [
            ...m,
            {
                id: `m_${stamp}_b`,
                agent: "omni",
                meta: `ledger.append → ${oReply.newExpense.id} · ${oReply.newExpense.status}`,
                reply: oReply,
            },
        ]);
        push("omni", "success", `Ledger row ${oReply.newExpense.id} committed · €${oReply.newExpense.amount.toLocaleString()}`);
        bumpTokens(complexity === "macro" ? 168 : 96);
        // ── 3. Aegis Guard ─────────────────────────────────────────────
        await wait(420);
        push("aegis", "info", "Aegis_Guard → mint_jwt + acl_diff + sha256(session)…");
        await wait(320);
        const aReply = makeAegisReply(prompt, intent, complexity);
        aReply.events.forEach((e) => pushSec(e.kind, e.line));
        push("aegis", "success", `Vector signed · ${aReply.events.length} security events emitted`);
        setMessages((m) => [
            ...m,
            {
                id: `m_${stamp}_c`,
                agent: "aegis",
                meta: `compliance OK · PII masked · ${aReply.events.length} events → terminal`,
                reply: aReply,
            },
        ]);
        bumpTokens(complexity === "macro" ? 96 : 58);
        // Completion pulse — append a micro celebratory marker.
        setMessages((m) => [
            ...m,
            {
                id: `m_${stamp}_pulse`,
                agent: "concierge",
                meta: "task complete · agents idle · pulse",
                opener: complexity === "macro" ? "Orchestration sealed. Three agents, one verdict. 🎯" : "Done. Tidy, signed, shipped. ✨",
                schedule: [],
                closer: "",
                pulse: true,
            },
        ]);
        setWorking(false);
    }
    function handleSend() {
        const text = input.trim();
        if (!text || working)
            return;
        setMessages((m) => [...m, { id: `m_user_${Date.now()}`, agent: "user", text }]);
        setInput("");
        void runAgentChain(text);
    }
    // Consume a prompt pushed in by "More For You" cards.
    useEffect(() => {
        if (!pendingPrompt || working)
            return;
        const text = pendingPrompt;
        consumePrompt();
        setMessages((m) => [...m, { id: `m_user_${Date.now()}`, agent: "user", text }]);
        void runAgentChain(text);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingPrompt, working]);
    return (<AppShell>
      <PageHeader eyebrow="Module 01" title="Interactive Agent Hub" subtitle="Three specialized agents orchestrate every concierge moment. Wit up front, math in the middle, governance underneath."/>

      <div className="grid grid-cols-12 gap-4">
        {/* Chat viewport */}
        <div className="col-span-12 xl:col-span-8 flex flex-col gap-4">
          <div className="rounded-2xl border border-amber-200/60 bg-white shadow-luxe overflow-hidden">
            <div className="px-5 py-3.5 border-b border-amber-200/60 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-white to-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-xl bg-noir-grad grid place-items-center text-amber-300 ring-1 ring-amber-400/40 shadow-gold">
                  <Wand2 className="h-4 w-4"/>
                </div>
                <div>
                  <div className="text-[15px] font-bold tracking-tight">Concierge Console</div>
                  <div className="text-[12px] text-slate-500">3 agents · streaming · sandboxed</div>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px]">
                <span className="px-2 py-1 rounded-md bg-white ring-1 ring-amber-300 text-amber-800 font-mono">session sess.2c91</span>
                <span className="px-2 py-1 rounded-md bg-emerald-50 ring-1 ring-emerald-200 text-emerald-700 font-semibold">policy tier 1</span>
              </div>
            </div>

            <div className="h-[520px] overflow-y-auto px-6 py-5 space-y-4 bg-gradient-to-b from-white to-violet-50/30">
              {messages.map((m) => (<MessageBubble key={m.id} m={m} onGenerateReceipt={setReceipt}/>))}
              {working && (<div className="flex items-center gap-2 text-[12px] text-slate-500 pl-12">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500 animate-bounce"/>
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-bounce [animation-delay:120ms]"/>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:240ms]"/>
                  <span>agents conferring…</span>
                </div>)}
              <div ref={endRef}/>
            </div>

            <div className="px-4 py-3.5 border-t border-violet-100 bg-white">
              <div className="flex items-end gap-2 rounded-xl border border-violet-200 bg-violet-50/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-violet-400/30 transition-all">
                <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        }} placeholder="Ask the agents anything · pricing, allocation, governance" rows={2} className="flex-1 resize-none bg-transparent px-4 py-2.5 text-sm placeholder:text-slate-400 outline-none"/>
                <button onClick={handleSend} disabled={working || !input.trim()} className="m-1.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-noir-grad text-amber-300 ring-1 ring-amber-400/50 text-sm font-semibold hover:shadow-gold disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  <Send className="h-4 w-4"/> Send
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
            "hey",
            "Plan my deep work morning",
            "Run a comprehensive enterprise pricing audit",
            "Governance sweep · rotate tokens · seal compliance",
        ].map((q) => (<button key={q} onClick={() => setInput(q)} className="text-[11px] px-2.5 py-1 rounded-md bg-white border border-violet-100 text-slate-600 hover:border-violet-300 hover:text-violet-700 transition-all">
                    {q}
                  </button>))}
              </div>
            </div>
          </div>

          <AegisTerminal />
          <AgentRoster />
        </div>

        {/* Marketplace stream + More For You — fills full column height */}
        <div className="col-span-12 xl:col-span-4 flex flex-col gap-4">
          <MoreForYou />
          <div className="rounded-2xl border border-violet-100 bg-white overflow-hidden shadow-luxe flex-1 flex flex-col min-h-0">
            <div className="px-5 py-3.5 border-b border-violet-100 flex items-center justify-between bg-gradient-to-r from-rose-50/60 to-violet-50/40">
              <div className="flex items-center gap-2">
                <Wine className="h-4 w-4 text-rose-600"/>
                <div className="text-[14px] font-bold tracking-tight">Live Marketplace Stream</div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-emerald-600 font-bold">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"/>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"/>
                </span>
                live
              </span>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-violet-100/60">
              {PRODUCTS.map((p) => (<ProductCard key={p.id} product={p} onAnalyze={() => runAgentChain(`Analyze ${p.name}`, p)} working={working}/>))}
            </div>
          </div>
        </div>
      </div>

      <GeminiPipeline />
      <AssetMap />
      {adminMode && <AdminControlGrid />}

      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)}/>
    </AppShell>);
}
function AdminControlGrid() {
    const { pushSec, push, triggerPrompt } = usePipeline();
    const actions = [
        { label: "Force Token Re-mint", run: () => pushSec("TOKEN", "force re-mint → jwt rotated by sudo.l3") },
        { label: "Quarantine Agent Lane", run: () => pushSec("QUARANTINE", "lane omni.write → quarantined by sudo.l3") },
        { label: "Override Compliance Vector", run: () => push("aegis", "warn", "L3 override · compliance vector reset to 100% manually") },
        { label: "Inject Diagnostic Sweep", run: () => triggerPrompt("Run a full diagnostic sweep across every agent lane") },
    ];
    return (<div className="rounded-2xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50/80 to-white p-5 shadow-[0_12px_32px_-16px_rgba(16,185,129,0.25)] animate-fade-in">
      <div className="flex items-center gap-2 mb-3">
        <KeyRound className="h-4 w-4 text-emerald-600"/>
        <div className="text-sm font-bold tracking-tight text-emerald-900">Super-Admin L3 · Hidden Controls</div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {actions.map((a) => (<button key={a.label} onClick={a.run} className="text-left px-3 py-2 rounded-lg bg-white ring-1 ring-emerald-200 hover:ring-emerald-400 hover:shadow-sm text-[12px] font-semibold text-emerald-800 transition-all duration-300">
            {a.label}
          </button>))}
      </div>
    </div>);
}
function MessageBubble({ m, onGenerateReceipt }) {
    if (m.agent === "user") {
        return (<div className="flex justify-end animate-fade-in">
        <div className="max-w-[78%] rounded-2xl rounded-tr-sm bg-slate-900 text-white px-4 py-2.5 text-sm shadow-sm">
          {m.text}
        </div>
      </div>);
    }
    if (m.agent === "concierge-micro") {
        return (<div className="flex gap-3 animate-fade-in">
        <div className="h-9 w-9 shrink-0 rounded-xl grid place-items-center bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
          <Sparkles className="h-4 w-4"/>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[12px] font-semibold text-slate-900">Aura Concierge</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-100 text-violet-700">micro · {m.reply.mood}</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm bg-violet-50 border border-violet-100 px-4 py-2.5 text-sm text-slate-800">
            <span>{m.reply.line}</span>
            <span className="text-base leading-none">{m.reply.emoji}</span>
          </div>
        </div>
      </div>);
    }
    const meta = AGENT_BUBBLE[m.agent];
    const Icon = meta.icon;
    const isPulse = m.agent === "concierge" && "pulse" in m && m.pulse;
    if (isPulse) {
        return (<div className="flex justify-center animate-fade-in">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-[12px] font-medium text-emerald-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"/>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"/>
          </span>
          {m.opener}
        </div>
      </div>);
    }
    return (<div className="flex gap-3 animate-fade-in">
      <div className={`h-9 w-9 shrink-0 rounded-xl grid place-items-center ${meta.avatar}`}>
        <Icon className="h-4 w-4"/>
      </div>
      <div className="max-w-[88%] min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[12px] font-semibold text-slate-900">{meta.name}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded ${meta.tag}`}>{meta.role}</span>
        </div>
        <div className={`rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed ${meta.bubble}`}>
          {m.agent === "system" && <span className="whitespace-pre-wrap">{m.text}</span>}
          {m.agent === "concierge" && (<ConciergeBody opener={m.opener} schedule={m.schedule} closer={m.closer} badges={m.badges} flow={m.flow}/>)}
          {m.agent === "omni" && <OmniBody reply={m.reply} onGenerateReceipt={onGenerateReceipt}/>}
          {m.agent === "aegis" && <AegisBody reply={m.reply}/>}
        </div>
        {"meta" in m && m.meta && (<div className="mt-1 text-[10.5px] text-slate-400 font-mono">{m.meta}</div>)}
      </div>
    </div>);
}
const BADGE_TONE = {
    violet: "bg-violet-100 text-violet-700 ring-violet-200",
    emerald: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-100 text-amber-800 ring-amber-200",
    rose: "bg-rose-100 text-rose-700 ring-rose-200",
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
};
function ConciergeBody({ opener, schedule, closer, badges, flow, }) {
    return (<div className="space-y-3">
      <p className="text-slate-800">{opener}</p>
      {badges && badges.length > 0 && (<div className="flex flex-wrap gap-1.5">
          {badges.map((b) => (<span key={b.label} className={`text-[10.5px] px-2 py-0.5 rounded-full font-medium ring-1 ${BADGE_TONE[b.tone]}`}>
              {b.label}
            </span>))}
        </div>)}
      {flow && flow.length > 0 && (<div className="rounded-xl bg-white/70 ring-1 ring-violet-100 p-3">
          <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500 mb-2">Orchestration flow</div>
          <div className="flex flex-wrap items-center gap-1.5">
            {flow.map((f, i) => (<div key={i} className="flex items-center gap-1.5">
                <div className="rounded-lg bg-violet-50 ring-1 ring-violet-200 px-2.5 py-1.5">
                  <div className="text-[11px] font-semibold text-violet-800">{f.step}</div>
                  <div className="text-[10px] text-slate-500">{f.detail}</div>
                </div>
                {i < flow.length - 1 && <ArrowRight className="h-3 w-3 text-violet-400"/>}
              </div>))}
          </div>
        </div>)}
      {schedule.length > 0 && (<ul className="rounded-xl bg-white/70 ring-1 ring-violet-100 divide-y divide-violet-100/70 overflow-hidden">
          {schedule.map((s, i) => (<li key={i} className="flex items-start gap-3 px-3 py-2">
              <span className="text-[11px] font-mono font-semibold text-violet-700 tabular-nums w-16 shrink-0">{s.time}</span>
              <span className="text-[13px] text-slate-700">{s.task}</span>
            </li>))}
        </ul>)}
      {closer && <p className="text-slate-600 italic text-[13px]">{closer}</p>}
    </div>);
}
function OmniBody({ reply, onGenerateReceipt }) {
    const tx = reply.newExpense;
    return (<div className="space-y-3">
      <p className="text-slate-800">{reply.headline}</p>
      <div className="grid grid-cols-3 gap-2">
        {reply.metrics.map((mt) => (<div key={mt.label} className="rounded-lg bg-white/70 ring-1 ring-amber-100 px-3 py-2">
            <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{mt.label}</div>
            <div className="text-sm font-bold tabular-nums">{mt.value}</div>
            <div className={`text-[10.5px] font-mono ${mt.up ? "text-emerald-700" : "text-rose-700"}`}>
              {mt.up ? "▲" : "▼"} {mt.delta}
            </div>
          </div>))}
      </div>
      {reply.funnel && (<div className="rounded-lg bg-white/70 ring-1 ring-amber-100 p-3">
          <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500 mb-2">Conversion funnel · 24h</div>
          <div className="space-y-1.5">
            {reply.funnel.map((f) => (<div key={f.stage} className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-slate-600 w-20 shrink-0">{f.stage}</span>
                <div className="flex-1 h-5 rounded bg-amber-50 ring-1 ring-amber-100 overflow-hidden relative">
                  <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500" style={{ width: `${f.pct}%` }}/>
                  <span className="absolute inset-0 grid place-items-center text-[10.5px] font-mono font-semibold text-slate-800">
                    {f.value.toLocaleString()} · {f.pct}%
                  </span>
                </div>
              </div>))}
          </div>
        </div>)}
      {reply.table && (<div className="rounded-lg bg-white/70 ring-1 ring-amber-100 overflow-hidden">
          <table className="w-full text-[11.5px]">
            <thead className="bg-amber-50/60 text-slate-600">
              <tr>
                <th className="text-left px-3 py-1.5 font-semibold">Cost Center</th>
                <th className="text-right px-3 py-1.5 font-semibold">Spend</th>
                <th className="text-right px-3 py-1.5 font-semibold">Variance</th>
                <th className="text-right px-3 py-1.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100/70">
              {reply.table.map((r) => (<tr key={r.center}>
                  <td className="px-3 py-1.5 text-slate-700">{r.center}</td>
                  <td className="px-3 py-1.5 text-right font-mono tabular-nums">{r.spend}</td>
                  <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-700">{r.variance}</td>
                  <td className="px-3 py-1.5 text-right">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ring-1 ${r.status === "FLAG" ? "bg-rose-50 text-rose-700 ring-rose-200" : r.status === "WATCH" ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>)}
      <div className="rounded-lg bg-white/70 ring-1 ring-amber-100 px-3 py-2 flex items-center justify-between font-mono text-[12px]">
        <span className="text-slate-500">ledger.append</span>
        <span className="text-slate-700">{tx.id} · {tx.costCenter}</span>
        <span className={tx.amount >= 0 ? "text-emerald-700" : "text-rose-700"}>
          {tx.amount >= 0 ? "+" : "−"}€{Math.abs(tx.amount).toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Grid below has been refreshed with this row. Validate it on the Expense Optimizer tab.</span>
        {onGenerateReceipt && (<button onClick={() => onGenerateReceipt({
                id: tx.id,
                costCenter: tx.costCenter,
                source: tx.source,
                agentCode: tx.agentCode,
                amount: tx.amount,
                date: tx.date,
            })} className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 text-white text-[11px] font-medium hover:bg-slate-800 transition-all duration-300">
            <FileText className="h-3 w-3"/> Generate Secured PDF Invoice
          </button>)}
      </div>
    </div>);
}
function AegisBody({ reply }) {
    const kindStyle = {
        TOKEN: "text-violet-700",
        HASH: "text-sky-700",
        ACL: "text-emerald-700",
        QUARANTINE: "text-rose-700",
    };
    return (<div className="space-y-2">
      <p className="text-slate-800 not-italic font-sans text-sm">{reply.banner}</p>
      <pre className="rounded-lg bg-slate-900 text-slate-100 px-3 py-2 text-[11.5px] font-mono leading-relaxed overflow-x-auto">
    {reply.events.map((e, i) => `[${e.kind.padEnd(10)}] ${e.line}${i === reply.events.length - 1 ? "" : "\n"}`).join("")}
      </pre>
      <div className="text-[11px] text-slate-500">
        Mirrored to the <span className="font-semibold text-slate-700">Aegis Terminal</span> below
        — with categories: {reply.events.map((e) => (<span key={e.kind} className={`font-mono ${kindStyle[e.kind]}`}> {e.kind}</span>))}.
      </div>
    </div>);
}
const AGENT_BUBBLE = {
    concierge: {
        name: "Aura Concierge",
        role: "ui specialist",
        icon: Sparkles,
        avatar: "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white",
        bubble: "bg-violet-50 border border-violet-100 text-slate-800",
        tag: "bg-violet-100 text-violet-700",
    },
    omni: {
        name: "Omni Insights",
        role: "enterprise optimizer",
        icon: CircleDollarSign,
        avatar: "bg-gradient-to-br from-amber-500 to-orange-500 text-white",
        bubble: "bg-amber-50 border border-amber-100 text-slate-800",
        tag: "bg-amber-100 text-amber-700",
    },
    aegis: {
        name: "Aegis Guard",
        role: "governance",
        icon: ShieldCheck,
        avatar: "bg-gradient-to-br from-emerald-500 to-teal-500 text-white",
        bubble: "bg-emerald-50 border border-emerald-100 text-slate-800 font-mono text-[12.5px]",
        tag: "bg-emerald-100 text-emerald-700",
    },
    system: {
        name: "System",
        role: "kernel",
        icon: Bot,
        avatar: "bg-slate-900 text-white",
        bubble: "bg-slate-100 border border-slate-200 text-slate-700",
        tag: "bg-slate-200 text-slate-700",
    },
};
function ProductCard({ product, onAnalyze, working, }) {
    return (<div className="p-4 hover:bg-slate-50/80 transition-colors duration-300 group">
      <div className="flex gap-3">
        <img src={product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover shrink-0 ring-1 ring-slate-200" loading="lazy"/>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{product.category}</div>
            <div className="text-sm font-bold tabular-nums">€{product.price.toLocaleString()}</div>
          </div>
          <div className="text-sm font-semibold text-slate-900 truncate">{product.name}</div>
          <div className="text-[11px] text-slate-500 truncate">{product.house} · stock {product.stock}</div>
          <button onClick={onAnalyze} disabled={working} className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-700 hover:text-slate-900 group-hover:underline disabled:opacity-50 transition-all duration-300">
            Ask Agent to Analyze Item <ArrowRight className="h-3 w-3"/>
          </button>
        </div>
      </div>
    </div>);
}
function AgentRoster() {
    const items = [
        {
            icon: Sparkles,
            name: "Aura Concierge",
            role: "Front-facing UI specialist",
            tone: "Witty · playfully intelligent",
            skill: "Sentiment evaluation · dynamic UI shaping · luxury variants",
            gradient: "from-violet-500 to-fuchsia-500",
            ring: "ring-violet-200",
        },
        {
            icon: CircleDollarSign,
            name: "Omni Insights & Expense",
            role: "Enterprise optimizer",
            tone: "Serious · metrics-driven",
            skill: "Conversion math · expense pipelines · inventory valuation",
            gradient: "from-amber-500 to-orange-500",
            ring: "ring-amber-200",
        },
        {
            icon: ShieldCheck,
            name: "Aegis Security Guard",
            role: "Governance officer",
            tone: "Cool · uncompromising",
            skill: "Token signatures · prompt-injection flagging · PII masking",
            gradient: "from-emerald-500 to-teal-500",
            ring: "ring-emerald-200",
        },
    ];
    return (<div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((a) => {
            const Icon = a.icon;
            return (<div key={a.name} className={`rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5`}>
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${a.gradient} text-white grid place-items-center shadow-sm ring-4 ${a.ring} ring-opacity-40`}>
              <Icon className="h-5 w-5"/>
            </div>
            <div className="mt-3 text-sm font-bold tracking-tight">{a.name}</div>
            <div className="text-[11px] text-slate-500">{a.role}</div>
            <div className="mt-3 text-[11.5px] text-slate-600 leading-relaxed">{a.skill}</div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-[10.5px] uppercase tracking-[0.14em] text-slate-400">
              {a.tone}
            </div>
          </div>);
        })}
    </div>);
}
export function PageHeader({ eyebrow, title, subtitle, }) {
    return (<div className="rounded-2xl border border-amber-200/60 bg-white/85 backdrop-blur-md p-6 sm:p-8 shadow-luxe relative overflow-hidden">
      <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-amber-300/15 blur-3xl pointer-events-none"/>
      <div className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-slate-900/10 blur-3xl pointer-events-none"/>
      <div className="relative">
        <div className="text-[12px] uppercase tracking-[0.24em] text-amber-700 font-bold inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"/>
          {eyebrow}
        </div>
        <h1 className="mt-2 text-[28px] sm:text-[34px] font-black tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2.5 text-[15px] text-slate-600 max-w-3xl leading-relaxed">{subtitle}</p>
      </div>
    </div>);
}
function AegisTerminal() {
    const { secEvents, clearSec } = usePipeline();
    const ref = useRef(null);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    useEffect(() => {
        if (ref.current)
            ref.current.scrollTop = ref.current.scrollHeight;
    }, [secEvents]);
    const kindStyle = {
        TOKEN: "text-violet-300",
        HASH: "text-sky-300",
        ACL: "text-emerald-300",
        QUARANTINE: "text-rose-300",
    };
    return (<div className="mt-6 rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-slate-950 to-slate-900 text-slate-100 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.4)]">
      <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30 grid place-items-center">
            <Terminal className="h-3.5 w-3.5"/>
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">Aegis Terminal</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-emerald-300/70">
              tokens · hashes · access vectors
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300">
            <KeyRound className="h-3 w-3"/> {secEvents.length} events
          </span>
          <button onClick={clearSec} className="text-[11px] px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 transition-all duration-300 inline-flex items-center gap-1">
            <Lock className="h-3 w-3"/> seal
          </button>
        </div>
      </div>
      <div ref={ref} className="h-72 overflow-y-auto px-5 py-4 font-mono text-[12px] leading-relaxed bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_60%)]">
        {secEvents.map((e) => (<div key={e.id} className="flex gap-3 border-b border-white/5 py-1">
            <span className="text-slate-500 tabular-nums shrink-0" suppressHydrationWarning>
              {mounted ? new Date(e.ts).toLocaleTimeString([], { hour12: false }) : "--:--:--"}
            </span>
            <span className={`shrink-0 font-semibold ${kindStyle[e.kind] ?? "text-slate-300"}`}>
              [{e.kind}]
            </span>
            <span className="text-slate-200 break-all">{e.line}</span>
          </div>))}
        {secEvents.length === 0 && (<div className="text-slate-500 italic">Sealed · run a query to mint new tokens.</div>)}
      </div>
    </div>);
}

export default Index;
