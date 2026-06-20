import { useMemo } from "react";
import { CheckCircle2, FileText, X } from "lucide-react";
export function ReceiptModal({ receipt, onClose }) {
    const data = useMemo(() => {
        if (!receipt)
            return null;
        const gross = Math.abs(receipt.amount);
        const taxRate = 0.21;
        const subtotal = +(gross / (1 + taxRate)).toFixed(2);
        const vat = +(gross - subtotal).toFixed(2);
        const serial = `AURA-INV-${receipt.id.replace(/[^A-Z0-9]/gi, "").toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`;
        return { gross, subtotal, vat, taxRate, serial };
    }, [receipt]);
    if (!receipt || !data)
        return null;
    return (<div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-slate-900 text-white grid place-items-center">
              <FileText className="h-4 w-4"/>
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">Secured Digital Invoice</div>
              <div className="text-[11px] text-slate-500 font-mono">{data.serial}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200 transition-colors" aria-label="Close receipt">
            <X className="h-4 w-4"/>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-[12.5px]">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Issuer</div>
              <div className="font-bold text-slate-900">AuraCommerce S.A.</div>
              <div className="text-slate-600">Rue de la Concorde 18 · 1050 Brussels</div>
              <div className="text-slate-600">VAT BE0123.456.789</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Bill To</div>
              <div className="font-bold text-slate-900">{receipt.source}</div>
              <div className="text-slate-600">Cost Center · {receipt.costCenter}</div>
              <div className="text-slate-600 font-mono text-[11px]">Agent {receipt.agentCode}</div>
            </div>
          </div>

          <div className="rounded-xl ring-1 ring-slate-200 overflow-hidden">
            <table className="w-full text-[12.5px]">
              <thead className="bg-slate-50 text-[10.5px] uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold">Description</th>
                  <th className="text-right px-4 py-2 font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">{receipt.costCenter} · sandboxed orchestration ({receipt.date})</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">€{data.subtotal.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">VAT ({(data.taxRate * 100).toFixed(0)}%)</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">€{data.vat.toLocaleString()}</td>
                </tr>
                <tr className="bg-slate-900 text-white">
                  <td className="px-4 py-3 font-bold">Total Due</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-bold">€{data.gross.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-3 gap-3 text-[11px]">
            <Meta label="Issued" value={receipt.date}/>
            <Meta label="Method" value="Aegis Token Stream"/>
            <Meta label="Status" value={receipt.amount >= 0 ? "Inbound" : "Outbound"}/>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-emerald-50 ring-1 ring-emerald-200 p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-emerald-500 text-white grid place-items-center shadow-[0_0_0_4px_rgba(16,185,129,0.2)]">
                <CheckCircle2 className="h-5 w-5"/>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.16em] text-emerald-700 font-bold">Approved By</div>
                <div className="text-sm font-bold text-emerald-900">OMNI AGENT · Insights Core</div>
                <div className="text-[11px] text-emerald-700 font-mono">sig:omni:{data.serial.slice(-8)}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-[0.14em] text-emerald-700">Aegis Seal</div>
              <div className="text-sm font-mono text-emerald-900">SHA256·9F3A·VERIFIED</div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => window.print()} className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all">
              Print / Save PDF
            </button>
            <button onClick={onClose} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition-all">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>);
}
function Meta({ label, value }) {
    return (<div className="rounded-lg ring-1 ring-slate-200 px-3 py-2 bg-slate-50">
      <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{label}</div>
      <div className="text-[12.5px] font-semibold text-slate-800">{value}</div>
    </div>);
}
