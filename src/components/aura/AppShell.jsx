import { Link, useLocation } from "react-router-dom";
import { Activity, Database, Gauge, KeyRound, MessagesSquare, Receipt, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PipelinePanel } from "./PipelinePanel";
import { BackgroundBubbles } from "./BackgroundBubbles";
import { usePipeline } from "@/lib/pipeline-store";
const NAV = [
    { to: "/", label: "Agent Hub", icon: MessagesSquare },
    { to: "/expenses", label: "Expense Optimizer", icon: Receipt },
    { to: "/security", label: "Aegis Governance", icon: ShieldCheck },
];
function BrandMark({ size = 36 }) {
    return (<svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0">
      <defs>
        <linearGradient id="lumoraGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5d27a"/>
          <stop offset="100%" stopColor="#c49a3f"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#0f1729"/>
      <circle cx="32" cy="32" r="13" fill="none" stroke="url(#lumoraGold)" strokeWidth="2.5"/>
      <circle cx="32" cy="32" r="3.6" fill="url(#lumoraGold)"/>
      <circle cx="32" cy="13" r="2.4" fill="url(#lumoraGold)"/>
      <circle cx="32" cy="51" r="2.4" fill="url(#lumoraGold)"/>
      <circle cx="13" cy="32" r="2.4" fill="url(#lumoraGold)"/>
      <circle cx="51" cy="32" r="2.4" fill="url(#lumoraGold)"/>
    </svg>);
}
export function AppShell({ children }) {
    const { pathname } = useLocation();
    const { latencyMs, memoryStack, tokensUsed, adminMode, toggleAdmin, push, pushSec } = usePipeline();
    function onAdminToggle() {
        toggleAdmin();
        if (!adminMode) {
            toast.success("Admin tokens injected via Aegis Guard", {
                description: "Super Admin Tier 3 active · hidden controls revealed",
            });
            push("aegis", "success", "Authorization override · Tier 1 to Super Admin Tier 3 · tokens minted");
            pushSec("TOKEN", "elevated jwt to sudo.aegis.l3 · scope all");
        }
        else {
            toast("Returning to Standard Observer", { description: "Elevated tokens revoked" });
            push("aegis", "warn", "Authorization override revoked · Tier 3 to Tier 1");
            pushSec("ACL", "scope revoke · super_admin tier 3");
        }
    }
    return (<div className="min-h-screen text-slate-900 antialiased relative">
      <BackgroundBubbles />
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/90 border-b border-amber-200/60 shadow-[0_1px_0_rgba(196,154,63,0.18)]">
        <div className="mx-auto max-w-[1600px] px-5 h-[64px] flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <BrandMark size={42}/>
            <div className="leading-tight">
              <div className="text-[20px] font-black tracking-tight text-slate-900">Lumora</div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-slate-500 font-semibold">Concierge Intelligence</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-0.5 ml-3 p-1 rounded-xl bg-white ring-1 ring-amber-200/80 shadow-[0_1px_0_rgba(196,154,63,0.12)]">
            {NAV.map((n) => {
            const active = pathname === n.to;
            const Icon = n.icon;
            return (<Link key={n.to} to={n.to} className={[
                    "px-3.5 py-1.5 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-all duration-300",
                    active
                        ? "bg-gold-grad text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-amber-800 hover:bg-amber-50",
                ].join(" ")}>
                  <Icon className="h-4 w-4"/>
                  {n.label}
                </Link>);
        })}
          </nav>


          <div className="ml-auto flex items-center gap-1.5">
            <StatChip icon={Gauge} label="Latency" value={`${latencyMs}ms`} tone="emerald"/>
            <StatChip icon={Database} label="Memory" value={`${memoryStack}`} tone="gold"/>
            <StatChip icon={Activity} label="Tokens" value={tokensUsed.toLocaleString()} tone="noir"/>

            <button type="button" onClick={onAdminToggle} aria-pressed={adminMode} className={[
            "ml-1 inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-[11px] font-bold tracking-tight ring-1 transition-all duration-300",
            adminMode
                ? "bg-gold-grad text-slate-900 ring-amber-400 shadow-gold"
                : "bg-slate-900 text-amber-200 ring-amber-400/40 hover:ring-amber-300",
        ].join(" ")} title="Secure authorization override">
              <span className={["relative inline-flex h-4 w-7 rounded-full transition-all", adminMode ? "bg-slate-900/30" : "bg-amber-300/20"].join(" ")}>
                <span className={["absolute top-0.5 h-3 w-3 rounded-full bg-white shadow grid place-items-center transition-all", adminMode ? "left-3.5" : "left-0.5"].join(" ")}>
                  <KeyRound className={`h-2 w-2 ${adminMode ? "text-amber-700" : "text-slate-700"}`}/>
                </span>
              </span>
              {adminMode ? "Admin L3" : "Observer"}
            </button>

            <div className="hidden lg:flex items-center gap-2 pl-2 ml-1 border-l border-amber-200">
              <div className="text-right leading-tight">
                <div className="text-[14px] font-bold">Samra Amir</div>
                <div className="text-[11px] text-amber-700/90 font-semibold">
                  {adminMode ? "Super Admin · Tier 3" : "Concierge Director"}
                </div>
              </div>
              <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80" alt="Samra Amir" className={`h-9 w-9 rounded-full object-cover ring-2 shadow transition-all ${adminMode ? "ring-amber-400" : "ring-amber-300"}`}/>
            </div>
          </div>
        </div>
        {adminMode && (<div className="border-t border-amber-300 bg-gradient-to-r from-slate-900 via-amber-900/80 to-slate-900 text-amber-200 text-[11.5px] font-semibold px-6 py-1.5 flex items-center justify-center gap-2 animate-fade-in">
            <ShieldCheck className="h-3 w-3"/>
            Super Admin Tier 3 active · hidden grids, override actions, and secured invoice tooling unlocked.
          </div>)}
      </header>

      <div className="mx-auto max-w-[1600px] px-5 py-5 grid grid-cols-12 gap-4">
        <aside className="col-span-12 lg:col-span-3">
          <PipelinePanel />
        </aside>
        <main className="col-span-12 lg:col-span-9 space-y-4">{children}</main>
      </div>
    </div>);
}
function StatChip({ icon: Icon, label, value, tone, }) {
    const tones = {
        emerald: "bg-emerald-50/90 text-emerald-700 ring-emerald-200/80",
        gold: "bg-amber-50/90 text-amber-800 ring-amber-300/80",
        noir: "bg-slate-900 text-amber-200 ring-amber-400/40",
    };
    return (<div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold ring-1 ${tones[tone]}`}>
      <Icon className="h-3.5 w-3.5"/>
      <span className="opacity-70 font-normal">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>);
}
