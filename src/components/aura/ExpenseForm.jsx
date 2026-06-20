import { useState } from "react";
import { Plus, Sparkles, Tag, Building2, Hash, Coins, CalendarDays, ShieldCheck } from "lucide-react";
import { usePipeline } from "@/lib/pipeline-store";
const COST_CENTERS = [
    "CC-110 · Revenue",
    "CC-204 · Inventory",
    "CC-301 · COGS",
    "CC-410 · Marketing",
    "CC-902 · Governance",
];
const STATUSES = ["Approved", "Pending", "Flagged"];
const FLOW_TYPES = [
    { id: "income", label: "Income", hint: "Positive cash inflow", sign: 1 },
    { id: "expense", label: "Expense", hint: "Outflow / burn", sign: -1 },
];
let _seq = 8828;
export function ExpenseForm() {
    const { addExpense, push } = usePipeline();
    const [flow, setFlow] = useState("expense");
    const [source, setSource] = useState("");
    const [costCenter, setCostCenter] = useState(COST_CENTERS[0]);
    const [agentCode, setAgentCode] = useState("");
    const [amount, setAmount] = useState("");
    const [status, setStatus] = useState("Pending");
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [pulse, setPulse] = useState(false);
    function reset() {
        setSource("");
        setAgentCode("");
        setAmount("");
        setStatus("Pending");
        setFlow("expense");
    }
    function onSubmit(e) {
        e.preventDefault();
        const amt = parseFloat(amount);
        if (!source.trim() || !agentCode.trim() || !isFinite(amt) || amt <= 0)
            return;
        const sign = FLOW_TYPES.find((f) => f.id === flow).sign;
        const row = {
            id: `tx_${_seq++}`,
            source: source.trim(),
            costCenter,
            agentCode: agentCode.trim().toUpperCase(),
            amount: Math.round(amt) * sign,
            status,
            date,
        };
        addExpense(row);
        push("omni", "info", `Omni ingest · expense_write_tool queued · ${row.id}`);
        push("aegis", status === "Flagged" ? "warn" : "success", `Aegis policy check · ${row.id} → ${status.toUpperCase()}`);
        setPulse(true);
        setTimeout(() => setPulse(false), 700);
        reset();
    }
    return (<form onSubmit={onSubmit} className="relative rounded-2xl border border-amber-200/60 bg-white overflow-hidden">
      {/* Noir header band */}
      <div className="relative bg-noir-grad px-6 py-5 text-white">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.45),transparent_60%)]"/>
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-400/20 ring-1 ring-amber-300/40 grid place-items-center text-amber-300 shadow-gold">
              <Sparkles className="h-5 w-5"/>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-amber-300/80">New Ledger Entry</div>
              <div className="text-base font-bold tracking-tight">Add Expense to Pipeline</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] text-amber-200/80">
            <ShieldCheck className="h-3.5 w-3.5"/>
            Aegis countersigned · synthetic sandbox
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Flow segmented control */}
        <div className="md:col-span-12">
          <FieldLabel icon={Tag}>Flow type</FieldLabel>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100/80 ring-1 ring-slate-200">
            {FLOW_TYPES.map((f) => (<button key={f.id} type="button" onClick={() => setFlow(f.id)} className={[
                "px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 flex flex-col items-start",
                flow === f.id
                    ? f.id === "income"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-900 text-amber-200 shadow-sm"
                    : "text-slate-600 hover:bg-white",
            ].join(" ")}>
                <span className="font-semibold">{f.label}</span>
                <span className={`text-[10.5px] ${flow === f.id ? "opacity-80" : "text-slate-400"}`}>{f.hint}</span>
              </button>))}
          </div>
        </div>

        <Field className="md:col-span-7" label="Source / Vendor" icon={Building2}>
          <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. Hermès Paris · Restock" className={inputCls} required/>
        </Field>

        <Field className="md:col-span-5" label="Agent Code" icon={Hash}>
          <input value={agentCode} onChange={(e) => setAgentCode(e.target.value)} placeholder="OMNI-VLD-042" className={`${inputCls} font-mono tracking-tight uppercase`} required/>
        </Field>

        <Field className="md:col-span-5" label="Cost center">
          <select value={costCenter} onChange={(e) => setCostCenter(e.target.value)} className={inputCls}>
            {COST_CENTERS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field className="md:col-span-4" label="Amount (€)" icon={Coins}>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">€</span>
            <input type="number" min="0" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={`${inputCls} pl-7 tabular-nums font-semibold`} required/>
          </div>
        </Field>

        <Field className="md:col-span-3" label="Date" icon={CalendarDays}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} required/>
        </Field>

        <div className="md:col-span-12">
          <FieldLabel>Status</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => {
            const active = status === s;
            const tone = s === "Approved"
                ? "ring-emerald-300 text-emerald-700 bg-emerald-50"
                : s === "Pending"
                    ? "ring-amber-300 text-amber-700 bg-amber-50"
                    : "ring-rose-300 text-rose-700 bg-rose-50";
            return (<button key={s} type="button" onClick={() => setStatus(s)} className={[
                    "px-3 py-1.5 rounded-lg text-[12px] font-semibold ring-1 transition-all duration-300",
                    active ? `${tone} shadow-sm scale-[1.02]` : "ring-slate-200 text-slate-500 hover:text-slate-800",
                ].join(" ")}>
                  {s}
                </button>);
        })}
          </div>
        </div>

        <div className="md:col-span-12 flex items-center justify-between gap-3 pt-2 border-t border-slate-100 mt-1">
          <div className="text-[11px] text-slate-500">
            Entry will be prepended to the <span className="font-semibold text-slate-700">Expense Pipeline</span> below.
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={reset} className="px-3 py-2 rounded-lg text-[12.5px] font-medium text-slate-600 hover:bg-slate-100 transition-colors">
              Reset
            </button>
            <button type="submit" className={[
            "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12.5px] font-semibold",
            "bg-slate-900 text-amber-200 ring-1 ring-amber-400/40 shadow-gold",
            "hover:bg-slate-800 hover:text-amber-100 transition-all duration-300",
            pulse ? "scale-[1.04]" : "",
        ].join(" ")}>
              <Plus className="h-4 w-4"/>
              Push to Pipeline
            </button>
          </div>
        </div>
      </div>
    </form>);
}
const inputCls = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-200";
function FieldLabel({ children, icon: Icon }) {
    return (<div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-slate-500 font-semibold">
      {Icon && <Icon className="h-3 w-3"/>}
      {children}
    </div>);
}
function Field({ label, icon, children, className = "", }) {
    return (<div className={className}>
      <FieldLabel icon={icon}>{label}</FieldLabel>
      {children}
    </div>);
}
