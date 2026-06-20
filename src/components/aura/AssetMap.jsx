import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Activity, MapPin, Radar, Truck, Users, Wifi } from "lucide-react";
import { usePipeline } from "@/lib/pipeline-store";
const MapCanvas = lazy(() => import("./MapCanvas"));
const NODES = [
    { id: "n1", label: "EU West Vault", city: "Brussels", country: "Belgium", lat: 50.8503, lng: 4.3517, latencyMs: 14, status: "live", load: 62, steward: "Lina Vermeer" },
    { id: "n2", label: "UK Concierge", city: "London", country: "United Kingdom", lat: 51.5074, lng: -0.1278, latencyMs: 18, status: "live", load: 71, steward: "Oliver Hart" },
    { id: "n3", label: "Nordic Relay", city: "Stockholm", country: "Sweden", lat: 59.3293, lng: 18.0686, latencyMs: 22, status: "syncing", load: 48, steward: "Astrid Lindqvist" },
    { id: "n4", label: "MENA Bridge", city: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708, latencyMs: 41, status: "live", load: 80, steward: "Yusuf Al Mansoori" },
    { id: "n5", label: "APAC Mirror", city: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198, latencyMs: 64, status: "syncing", load: 55, steward: "Mei Lin Tan" },
    { id: "n6", label: "JP Edge", city: "Tokyo", country: "Japan", lat: 35.6762, lng: 139.6503, latencyMs: 78, status: "live", load: 67, steward: "Haruki Sato" },
    { id: "n7", label: "Americas Core", city: "Sao Paulo", country: "Brazil", lat: -23.5505, lng: -46.6333, latencyMs: 96, status: "queued", load: 34, steward: "Camila Ribeiro" },
    { id: "n8", label: "NA Primary", city: "New York", country: "United States", lat: 40.7128, lng: -74.006, latencyMs: 32, status: "live", load: 84, steward: "Elena Park" },
    { id: "n9", label: "South Asia Hub", city: "Karachi", country: "Pakistan", lat: 24.8607, lng: 67.0011, latencyMs: 58, status: "live", load: 69, steward: "Hamza Qureshi" },
    { id: "n10", label: "India Gateway", city: "Mumbai", country: "India", lat: 19.076, lng: 72.8777, latencyMs: 62, status: "live", load: 75, steward: "Priya Iyer" },
    { id: "n11", label: "Oceania Anchor", city: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093, latencyMs: 88, status: "syncing", load: 51, steward: "Noah Whitcombe" },
    { id: "n12", label: "West Coast Mirror", city: "Los Angeles", country: "United States", lat: 34.0522, lng: -118.2437, latencyMs: 44, status: "live", load: 73, steward: "Maya Chen" },
    { id: "n13", label: "Africa Relay", city: "Cape Town", country: "South Africa", lat: -33.9249, lng: 18.4241, latencyMs: 102, status: "queued", load: 39, steward: "Thando Mbeki" },
    { id: "n14", label: "Northern Europe", city: "Berlin", country: "Germany", lat: 52.52, lng: 13.405, latencyMs: 24, status: "live", load: 78, steward: "Klara Berger" },
    { id: "n15", label: "Canada Edge", city: "Toronto", country: "Canada", lat: 43.6532, lng: -79.3832, latencyMs: 36, status: "live", load: 65, steward: "Liam Tremblay" },
    { id: "n16", label: "Hong Kong Vault", city: "Hong Kong", country: "Hong Kong", lat: 22.3193, lng: 114.1694, latencyMs: 71, status: "syncing", load: 60, steward: "Wing Chan" },
];
const ROUTES = [
    ["n1", "n2"], ["n2", "n3"], ["n1", "n4"], ["n4", "n5"], ["n5", "n6"], ["n1", "n8"], ["n8", "n7"],
    ["n4", "n9"], ["n9", "n10"], ["n10", "n5"], ["n6", "n11"], ["n8", "n12"], ["n12", "n7"], ["n13", "n4"], ["n14", "n1"], ["n15", "n8"], ["n5", "n16"],
];
const STATUS_COLOR = {
    live: "#10b981",
    syncing: "#f59e0b",
    queued: "#f43f5e",
};
const PEOPLE = [
    { name: "Lina Vermeer", role: "Vault Steward", city: "Brussels", lat: 50.8503, lng: 4.3517, avatar: "https://i.pravatar.cc/64?img=47", accent: "#10b981" },
    { name: "Oliver Hart", role: "Concierge Lead", city: "London", lat: 51.5074, lng: -0.1278, avatar: "https://i.pravatar.cc/64?img=12", accent: "#6366f1" },
    { name: "Yusuf Al Mansoori", role: "Bridge Operator", city: "Dubai", lat: 25.2048, lng: 55.2708, avatar: "https://i.pravatar.cc/64?img=33", accent: "#c49a3f" },
    { name: "Mei Lin Tan", role: "APAC Mirror", city: "Singapore", lat: 1.3521, lng: 103.8198, avatar: "https://i.pravatar.cc/64?img=45", accent: "#ec4899" },
    { name: "Haruki Sato", role: "Edge Engineer", city: "Tokyo", lat: 35.6762, lng: 139.6503, avatar: "https://i.pravatar.cc/64?img=51", accent: "#f43f5e" },
    { name: "Elena Park", role: "Primary Director", city: "New York", lat: 40.7128, lng: -74.006, avatar: "https://i.pravatar.cc/64?img=29", accent: "#0ea5e9" },
];
const DISPATCH_VERBS = [
    "vault sync acknowledged",
    "concierge handoff complete",
    "policy vector recomputed",
    "ledger row mirrored",
    "encryption seal refreshed",
    "telemetry beacon received",
    "edge cache warmed",
    "fan out dispatch sealed",
];
export function AssetMap() {
    const { push } = usePipeline();
    const [tick, setTick] = useState(0);
    const [logs, setLogs] = useState([]);
    const [focus, setFocus] = useState(null);
    const [activeId, setActiveId] = useState(null);
    const [mounted, setMounted] = useState(false);
    const counter = useRef(0);
    useEffect(() => setMounted(true), []);
    useEffect(() => {
        const t = setInterval(() => {
            setTick((v) => v + 1);
            const a = NODES[Math.floor(Math.random() * NODES.length)];
            let b = NODES[Math.floor(Math.random() * NODES.length)];
            while (b.id === a.id)
                b = NODES[Math.floor(Math.random() * NODES.length)];
            const verb = DISPATCH_VERBS[Math.floor(Math.random() * DISPATCH_VERBS.length)];
            const ms = 18 + Math.floor(Math.random() * 120);
            counter.current += 1;
            setLogs((prev) => [
                { id: `dl_${Date.now()}_${counter.current}`, ts: Date.now(), from: a.city, to: b.city, verb, ms },
                ...prev,
            ].slice(0, 24));
        }, 2400);
        return () => clearInterval(t);
    }, []);
    const totals = useMemo(() => ({
        live: NODES.filter((n) => n.status === "live").length,
        syncing: NODES.filter((n) => n.status === "syncing").length,
        queued: NODES.filter((n) => n.status === "queued").length,
    }), []);
    function focusNode(n) {
        setFocus([n.lat, n.lng]);
        setActiveId(n.id);
        push("system", "info", `map focus to ${n.city} · ${n.label} · ${n.latencyMs}ms`);
    }
    return (<div className="rounded-2xl border border-violet-100 bg-white overflow-hidden shadow-luxe">
      <div className="px-5 py-3.5 border-b border-violet-100 flex items-center justify-between gap-3 bg-gradient-to-r from-violet-50/60 to-rose-50/40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-brand-grad text-white grid place-items-center shadow-sm shrink-0">
            <Radar className="h-4.5 w-4.5"/>
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-bold tracking-tight">Global Asset Dispatch</div>
            <div className="text-[11px] text-slate-500 truncate">{NODES.length} nodes · {ROUTES.length} active vectors · live OpenStreetMap</div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-1.5 text-[10.5px]">
          <Pill color="bg-emerald-500" label={`${totals.live} live`}/>
          <Pill color="bg-amber-500" label={`${totals.syncing} sync`}/>
          <Pill color="bg-rose-500" label={`${totals.queued} queue`}/>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-0">
        {/* Map */}
        <div className="col-span-12 lg:col-span-8 relative">
          {mounted ? (<Suspense fallback={<div className="h-[460px] grid place-items-center text-xs text-slate-500">loading map…</div>}>
              <MapCanvas nodes={NODES} routes={ROUTES} tick={tick} focus={focus} activeId={activeId} onNodeClick={focusNode} people={PEOPLE}/>

            </Suspense>) : (<div className="h-[460px] grid place-items-center text-xs text-slate-500">loading map…</div>)}
        </div>

        {/* Side rail: locations + people + logs */}
        <div className="col-span-12 lg:col-span-4 border-l border-violet-100 bg-gradient-to-b from-white to-violet-50/40 flex flex-col h-[460px]">
          {/* Locations */}
          <div className="px-3.5 py-2.5 border-b border-violet-100">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-violet-700 font-bold mb-1.5">
              <MapPin className="h-3 w-3"/> Locations
            </div>
            <div className="space-y-1 max-h-[140px] overflow-y-auto pr-1">
              {NODES.map((n) => (<button key={n.id} onClick={() => focusNode(n)} className={[
                "w-full text-left rounded-lg px-2 py-1.5 ring-1 transition-all flex items-center gap-2",
                activeId === n.id ? "bg-violet-50 ring-violet-300" : "bg-white ring-slate-200 hover:ring-violet-200",
            ].join(" ")}>
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ background: STATUS_COLOR[n.status] }}/>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-bold text-slate-800 truncate">{n.city}</div>
                    <div className="text-[10px] text-slate-500 truncate">{n.label}</div>
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-violet-700 shrink-0">{n.latencyMs}ms</span>
                </button>))}
            </div>
          </div>

          {/* People */}
          <div className="px-3.5 py-2.5 border-b border-violet-100">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-rose-600 font-bold mb-1.5">
              <Users className="h-3 w-3"/> People online
              <span className="ml-auto inline-flex items-center gap-1 text-emerald-600 normal-case tracking-normal">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"/>
                {PEOPLE.length}
              </span>
            </div>
            <div className="flex -space-x-1.5">
              {PEOPLE.map((p) => (<img key={p.name} src={p.avatar} alt={p.name} title={`${p.name} · ${p.role} · ${p.city}`} className="h-7 w-7 rounded-full ring-2 ring-white object-cover shadow-sm hover:scale-110 hover:z-10 transition-transform" loading="lazy"/>))}
            </div>
          </div>

          {/* Live dispatch log */}
          <div className="px-3.5 py-2.5 flex-1 min-h-0 flex flex-col">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-violet-700 font-bold mb-1.5">
              <Activity className="h-3 w-3"/> Dispatch log
              <span className="ml-auto inline-flex items-center gap-1 text-emerald-600 normal-case tracking-normal">
                <Wifi className="h-2.5 w-2.5"/> streaming
              </span>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto font-mono text-[10.5px] space-y-0.5 pr-1">
              {logs.length === 0 && <div className="text-slate-400 italic">awaiting dispatch…</div>}
              {logs.map((l) => (<div key={l.id} className="flex items-center gap-1.5 py-0.5 border-b border-dashed border-violet-100/70">
                  <span className="text-violet-400 tabular-nums">{new Date(l.ts).toLocaleTimeString([], { hour12: false })}</span>
                  <span className="text-slate-700 truncate flex-1">
                    <span className="text-violet-700 font-semibold">{l.from}</span>
                    <span className="text-slate-400"> → </span>
                    <span className="text-rose-600 font-semibold">{l.to}</span>
                    <span className="text-slate-500"> · {l.verb}</span>
                  </span>
                  <span className="text-emerald-600 tabular-nums shrink-0">{l.ms}ms</span>
                </div>))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-2 border-t border-violet-100 bg-violet-50/30 flex items-center gap-2 text-[11px] text-violet-700">
        <Truck className="h-3 w-3"/>
        Dispatch vectors recompute every 2.4s · click any node to focus · OpenStreetMap tiles via Carto
      </div>
    </div>);
}
function Pill({ color, label }) {
    return (<span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white ring-1 ring-slate-200 font-semibold text-slate-700">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`}/>
      {label}
    </span>);
}
