import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { EXPENSES as SEED_EXPENSES } from "./aura-data";
const Ctx = createContext(null);
const SEED = [
    { agent: "system", level: "info", message: "Boot sequence initiated → AuraCommerce/v3.2.1" },
    { agent: "aegis", level: "success", message: "Token signature verified · sha256:9f3a…b71c · STATUS 200" },
    { agent: "concierge", level: "info", message: "Agent [Concierge_Core] hydrating product_lookup_tool…" },
    { agent: "omni", level: "info", message: "Agent [Omni_Insights] streaming conversion_funnel_v4 …" },
    { agent: "aegis", level: "warn", message: "Sandbox policy: masked credential AURA_SECRET=••••••••" },
    { agent: "system", level: "success", message: "All 3 agents online · handshake complete" },
];
let _id = 0;
const nextId = () => `log_${Date.now().toString(36)}_${(_id++).toString(36)}`;
// Use a deterministic baseline timestamp so SSR and client agree on seed log ts values
const BOOT_TS = 1_750_000_000_000;
export function PipelineProvider({ children }) {
    const [logs, setLogs] = useState(() => SEED.map((l, i) => ({ ...l, id: `seed_${i}`, ts: BOOT_TS - (SEED.length - i) * 1200 })));
    const [latencyMs, setLatency] = useState(14);
    const [tokensUsed, setTokens] = useState(48213);
    const memoryStack = logs.length;
    const [expenses, setExpenses] = useState(SEED_EXPENSES);
    const addExpense = useCallback((row) => {
        setExpenses((prev) => [row, ...prev].slice(0, 40));
    }, []);
    const [secEvents, setSecEvents] = useState(() => [
        { id: "se_0", ts: BOOT_TS - 8000, kind: "TOKEN", line: "issued jwt → eyJhbGciOiJIUzI1Ni…aud=aura.tier1" },
        { id: "se_1", ts: BOOT_TS - 5000, kind: "ACL", line: "scope grant → [concierge.read, ledger.read]" },
        { id: "se_2", ts: BOOT_TS - 2000, kind: "HASH", line: "sha256(session) = 9f3a8b71c0e2d5… ✓" },
    ]);
    const _sid = useRef(0);
    const pushSec = useCallback((kind, line) => {
        setSecEvents((prev) => [
            ...prev,
            { id: `se_${Date.now().toString(36)}_${(_sid.current++).toString(36)}`, ts: Date.now(), kind, line },
        ].slice(-80));
    }, []);
    const clearSec = useCallback(() => setSecEvents([]), []);
    const push = useCallback((agent, level, message) => {
        setLogs((prev) => {
            const next = [...prev, { id: nextId(), ts: Date.now(), agent, level, message }];
            return next.length > 200 ? next.slice(next.length - 200) : next;
        });
    }, []);
    const bumpTokens = useCallback((n) => setTokens((t) => t + n), []);
    const [adminMode, setAdminMode] = useState(false);
    const toggleAdmin = useCallback(() => setAdminMode((v) => !v), []);
    const [pendingPrompt, setPendingPrompt] = useState(null);
    const triggerPrompt = useCallback((text) => setPendingPrompt(text), []);
    const consumePrompt = useCallback(() => setPendingPrompt(null), []);
    const [telemetry, setTelemetry] = useState({
        conciergeMemory: 94.8,
        omniLatencyMs: 1200,
        aegisCompliance: 100,
    });
    useEffect(() => {
        const t = setInterval(() => {
            setLatency(() => 11 + Math.floor(Math.random() * 9));
            setTelemetry((prev) => ({
                conciergeMemory: Math.min(99.4, Math.max(91, prev.conciergeMemory + (Math.random() - 0.5) * 1.4)),
                omniLatencyMs: Math.max(820, Math.min(1640, prev.omniLatencyMs + (Math.random() - 0.5) * 180)),
                aegisCompliance: 100,
            }));
        }, 3200);
        return () => clearInterval(t);
    }, []);
    const beat = useRef(0);
    useEffect(() => {
        const t = setInterval(() => {
            beat.current += 1;
            const variants = [
                { a: "aegis", l: "info", m: `Heartbeat #${beat.current} · compliance vector OK` },
                { a: "omni", l: "info", m: `Ledger tick · gross_margin Δ +0.${Math.floor(Math.random() * 9)}%` },
                { a: "concierge", l: "info", m: `Idle observer · sentiment baseline = ${(0.7 + Math.random() * 0.25).toFixed(2)}` },
            ];
            const v = variants[beat.current % variants.length];
            push(v.a, v.l, v.m);
        }, 6500);
        return () => clearInterval(t);
    }, [push]);
    const value = useMemo(() => ({
        logs, push, clear: () => setLogs([]),
        latencyMs, memoryStack, tokensUsed, bumpTokens,
        expenses, addExpense, secEvents, pushSec, clearSec,
        adminMode, toggleAdmin,
        pendingPrompt, triggerPrompt, consumePrompt,
        telemetry,
    }), [logs, push, latencyMs, memoryStack, tokensUsed, bumpTokens, expenses, addExpense, secEvents, pushSec, clearSec, adminMode, toggleAdmin, pendingPrompt, triggerPrompt, consumePrompt, telemetry]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function usePipeline() {
    const ctx = useContext(Ctx);
    if (!ctx)
        throw new Error("usePipeline must be used within <PipelineProvider>");
    return ctx;
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
