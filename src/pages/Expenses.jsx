import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, CircleAlert, Clock, Coins, FileText, Filter, Receipt, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/aura/AppShell";
import { ReceiptModal } from "@/components/aura/ReceiptModal";
import { ExpenseForm } from "@/components/aura/ExpenseForm";
import { PageHeader } from "./Index";
import { FUNNEL_SERIES } from "@/lib/aura-data";
import { usePipeline } from "@/lib/pipeline-store";
const STATUS_STYLES = {
    Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Pending: "bg-amber-50 text-amber-700 ring-amber-200",
    Flagged: "bg-rose-50 text-rose-700 ring-rose-200",
};
function ExpensesPage() {
    useEffect(() => {
        document.title = "Expense Optimizer · Lumora";
    }, []);
    const { push, expenses } = usePipeline();
    const [filter, setFilter] = useState("All");
    const [receipt, setReceipt] = useState(null);
    const rows = useMemo(() => (filter === "All" ? expenses : expenses.filter((r) => r.status === filter)), [filter, expenses]);
    const revenue = expenses.filter((r) => r.amount > 0).reduce((s, r) => s + r.amount, 0);
    const burn = expenses.filter((r) => r.amount < 0).reduce((s, r) => s + r.amount, 0);
    const net = revenue + burn;
    function approve(row) {
        push("omni", "info", `Omni invoking expense_write_tool · ${row.id}`);
        push("aegis", "success", `Aegis countersign · ${row.id} → APPROVED`);
    }
    return (<AppShell>
      <PageHeader eyebrow="Module 02" title="Enterprise Expense & Pipeline Optimizer" subtitle="Omni Insights tracks every cost center, every conversion, every reorder horizon — all in synthetic, sandboxed local state."/>

      {/* KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={TrendingUp} label="Net Revenue (14d)" value={`€${revenue.toLocaleString()}`} delta="+12.4%" up/>
        <KpiCard icon={ArrowDownRight} label="Operating Burn" value={`€${Math.abs(burn).toLocaleString()}`} delta="−3.1%" up={false}/>
        <KpiCard icon={Coins} label="Net Margin" value={`€${net.toLocaleString()}`} delta="+8.9%" up/>
          <KpiCard icon={Receipt} label="Open Approvals" value={`${expenses.filter(r => r.status === "Pending").length}`} delta="2 escalations"/>
      </div>

      {/* Funnel chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold tracking-tight">Conversion Funnel · 14-day window</div>
            <div className="text-[11px] text-slate-500 mt-0.5">impressions · sessions · conversions · synthesized by Omni</div>
          </div>
          <div className="flex items-center gap-3 text-[12px] text-slate-500">
            <Legend dot="bg-gradient-to-br from-sky-400 to-blue-500" label="impressions"/>
            <Legend dot="bg-gradient-to-br from-amber-400 to-orange-500" label="sessions"/>
            <Legend dot="bg-gradient-to-br from-emerald-400 to-teal-500" label="conversions"/>
          </div>
        </div>
        <FunnelChart />
      </div>

      {/* Add expense form */}
      <ExpenseForm />

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-slate-700"/>
            <div className="text-sm font-bold tracking-tight">Expense Pipeline</div>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 ring-1 ring-slate-200 rounded-lg p-0.5">
            <Filter className="h-3.5 w-3.5 text-slate-400 ml-2"/>
            {["All", "Approved", "Pending", "Flagged"].map((f) => (<button key={f} onClick={() => setFilter(f)} className={[
                "px-2.5 py-1 rounded-md text-[12px] font-medium transition-all duration-300",
                filter === f ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900",
            ].join(" ")}>
                {f}
              </button>))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <Th>Transaction</Th>
                <Th>Source</Th>
                <Th>Cost Center</Th>
                <Th>Agent Code</Th>
                <Th right>Amount</Th>
                <Th>Status</Th>
                <Th right>Action</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (<tr key={r.id} className="hover:bg-slate-50/60 transition-colors duration-300">
                  <Td><span className="font-mono text-[12px] text-slate-700">{r.id}</span><div className="text-[10.5px] text-slate-400">{r.date}</div></Td>
                  <Td>{r.source}</Td>
                  <Td className="text-slate-600">{r.costCenter}</Td>
                  <Td><span className="font-mono text-[11.5px] text-slate-700">{r.agentCode}</span></Td>
                  <Td right>
                    <span className={`tabular-nums font-semibold ${r.amount >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                      {r.amount >= 0 ? "+" : "−"}€{Math.abs(r.amount).toLocaleString()}
                    </span>
                  </Td>
                  <Td>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ring-1 ${STATUS_STYLES[r.status]}`}>
                      {r.status === "Approved" && <CheckCircle2 className="h-3 w-3"/>}
                      {r.status === "Pending" && <Clock className="h-3 w-3"/>}
                      {r.status === "Flagged" && <CircleAlert className="h-3 w-3"/>}
                      {r.status}
                    </span>
                  </Td>
                  <Td right>
                    <div className="inline-flex items-center gap-1.5">
                      <button onClick={() => setReceipt({
                id: r.id,
                costCenter: r.costCenter,
                source: r.source,
                agentCode: r.agentCode,
                amount: r.amount,
                date: r.date,
            })} className="text-[11.5px] font-medium px-2.5 py-1 rounded-md bg-white ring-1 ring-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 transition-all duration-300">
                        <FileText className="h-3 w-3"/> PDF
                      </button>
                      <button onClick={() => approve(r)} className="text-[11.5px] font-medium px-2.5 py-1 rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-all duration-300">
                        Validate
                      </button>
                    </div>
                  </Td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)}/>
    </AppShell>);
}
function KpiCard({ icon: Icon, label, value, delta, up, }) {
    return (<div className="rounded-2xl border border-amber-200/60 bg-white p-5 transition-all duration-300 hover:shadow-gold hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-[0.16em] text-slate-500">{label}</div>
        <div className="h-9 w-9 rounded-xl bg-noir-grad text-amber-300 grid place-items-center ring-1 ring-amber-400/40 shadow-gold">
          <Icon className="h-4 w-4"/>
        </div>
      </div>
      <div className="mt-3 text-[26px] font-bold tabular-nums">{value}</div>
      {delta && (<div className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${up === undefined ? "text-slate-500" : up ? "text-emerald-700" : "text-rose-700"}`}>
          {up !== undefined && (up ? <ArrowUpRight className="h-3 w-3"/> : <ArrowDownRight className="h-3 w-3"/>)}
          {delta}
        </div>)}
    </div>);
}
function Legend({ dot, label }) {
    return (<div className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${dot}`}/>
      {label}
    </div>);
}
function FunnelChart() {
    const maxImp = Math.max(...FUNNEL_SERIES.map((d) => d.impressions));
    return (<div className="mt-6 grid grid-cols-14 gap-2 h-56" style={{ gridTemplateColumns: `repeat(${FUNNEL_SERIES.length}, minmax(0, 1fr))` }}>
      {FUNNEL_SERIES.map((d) => {
            const impH = (d.impressions / maxImp) * 100;
            const sesH = (d.sessions / maxImp) * 100;
            const conH = (d.conversions / maxImp) * 100 * 4; // amplify so it's visible
            return (<div key={d.day} className="flex flex-col items-center justify-end gap-0.5 group">
            <div className="w-full flex items-end justify-center gap-0.5 h-full">
              <div className="w-1/3 rounded-t bg-gradient-to-t from-sky-300 to-blue-500 group-hover:from-sky-400 group-hover:to-blue-600 shadow-sm transition-all duration-500" style={{ height: `${impH}%` }}/>
              <div className="w-1/3 rounded-t bg-gradient-to-t from-amber-300 to-orange-500 group-hover:from-amber-400 group-hover:to-orange-600 shadow-sm transition-all duration-500" style={{ height: `${sesH}%` }}/>
              <div className="w-1/3 rounded-t bg-gradient-to-t from-emerald-300 to-teal-500 group-hover:from-emerald-400 group-hover:to-teal-600 shadow-sm transition-all duration-500" style={{ height: `${Math.min(conH, 100)}%` }}/>
            </div>
            <div className="text-[9.5px] text-slate-400 mt-1">{d.day}</div>
          </div>);
        })}
    </div>);
}
function Th({ children, right }) {
    return <th className={`px-6 py-3 font-semibold ${right ? "text-right" : "text-left"}`}>{children}</th>;
}
function Td({ children, right, className = "" }) {
    return <td className={`px-6 py-3.5 align-top ${right ? "text-right" : ""} ${className}`}>{children}</td>;
}

export default ExpensesPage;
