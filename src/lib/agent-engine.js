// Multi-agent response engine.
//
// Each agent has a bank of role-appropriate templates. The engine
// remembers which templates were used (per agent) and never repeats
// until the pool is exhausted — at which point the cycle resets.
//
// Concierge: witty task-organization & daily-life scheduling.
// Omni:      computes a fresh expense row + corporate metric tuple.
// Aegis:     emits cryptographic tokens, ACL grants, and access hashes.
// ----- shared helpers --------------------------------------------------
const HEX = "0123456789abcdef";
const rand = (n) => Math.floor(Math.random() * n);
const hex = (len) => Array.from({ length: len }, () => HEX[rand(16)]).join("");
const pickN = (arr, n) => {
    const out = [];
    const used = new Set();
    while (out.length < n && used.size < arr.length) {
        const i = rand(arr.length);
        if (!used.has(i)) {
            used.add(i);
            out.push(arr[i]);
        }
    }
    return out;
};
// Per-agent rotation cursor so we never emit the same template twice
// in a row across an entire session.
const rotation = {};
function nextIndex(key, total) {
    if (!rotation[key] || rotation[key].length === 0) {
        // Fresh shuffled order.
        const order = Array.from({ length: total }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
            const j = rand(i + 1);
            [order[i], order[j]] = [order[j], order[i]];
        }
        rotation[key] = order;
    }
    return rotation[key].shift();
}
export function classify(prompt) {
    const p = prompt.toLowerCase();
    if (/(schedule|plan|day|morning|tomorrow|week|task|todo|organi[sz]e|routine|calendar|focus)/.test(p))
        return "schedule";
    if (/(expense|burn|cost|budget|spend|finance|ledger|margin|revenue|metric|kpi|pricing)/.test(p))
        return "expense";
    if (/(security|auth|token|hash|breach|inject|threat|govern|compliance|audit)/.test(p))
        return "security";
    if (/(wine|watch|bag|hermes|patek|cartier|product|item|allocation|stock|analyze item)/.test(p))
        return "product";
    return "general";
}
// ----- complexity classifier -----------------------------------------
// Differentiates a single-word pleasantry ("hey") from a heavyweight
// enterprise brief. Drives whether the agents short-circuit with a
// witty one-liner or fan out into full multi-agent orchestration.
const MICRO_GREETINGS = /^(hey+|hi+|hello+|yo+|sup+|hola+|heya+|gm|morning|evening|thanks?|thx|ty|ok+|okay|cool|nice|hm+)[\s!.?]*$/i;
export function gauge(prompt) {
    const t = prompt.trim();
    if (!t)
        return "micro";
    if (MICRO_GREETINGS.test(t))
        return "micro";
    const words = t.split(/\s+/).length;
    if (words <= 3 && t.length < 22)
        return "micro";
    const macroSignal = /(audit|sweep|architecture|enterprise|governance|full|comprehensive|end-to-end|deep dive|quarterly|portfolio|roadmap|optimi[sz]e|restructur|migration|strateg)/i;
    if (words >= 14 || macroSignal.test(t))
        return "macro";
    return "standard";
}
// ----- micro greeting bank (rotates, never repeats consecutively) ----
const MICRO_GREETING_REPLIES = [
    { line: "Hey Samra — vault's online, brew is hot. What's the target? ", emoji: "⚡", mood: "ready" },
    { line: "Hi. Three agents on deck, zero alarms. Point me at something.", emoji: "🎯", mood: "focused" },
    { line: "Yo. Pricing's tidy, tokens are fresh, vibes are immaculate.", emoji: "💎", mood: "luxe" },
    { line: "Good to see you. Want a schedule, an audit, or just gossip?", emoji: "✨", mood: "warm" },
    { line: "Online and lightly caffeinated. Hand me one sentence and I'll move.", emoji: "🚀", mood: "primed" },
    { line: "Heya. Ledger's green, Aegis is bored — perfect time to ship something.", emoji: "🟢", mood: "calm" },
    { line: "Hello. I rotate jokes and tokens. Drop a real task and watch.", emoji: "🪄", mood: "playful" },
];
export function makeMicroReply() {
    const i = nextIndex("con_micro", MICRO_GREETING_REPLIES.length);
    const r = MICRO_GREETING_REPLIES[i];
    return { kind: "micro", ...r };
}
const CONCIERGE_BANKS = {
    schedule: {
        openers: [
            "Right — let's choreograph today like a Patek movement: precise, but never sweaty.",
            "Diagnosis: you have ambition and finite caffeine. Here's the surgical plan.",
            "Calendar Tetris incoming. I've stacked the heavy blocks before your willpower clocks out.",
            "Look, you didn't hire me to be soft. Here's the day, ruthlessly kerned.",
        ],
        closers: [
            "Protect the deep-work block like it's the last Birkin in stock.",
            "If anyone tries to invade the 14:00 slot, I'll have Aegis throw them out politely.",
            "Hydrate, breathe, and pretend the inbox doesn't exist until lunch.",
            "I'll re-run the plan at 18:00 — by then we'll know if reality cooperated.",
        ],
        schedules: [
            [
                { time: "07:30", task: "Espresso · skim Bloomberg luxury index · 0 emails" },
                { time: "09:00", task: "Deep work: Q3 concierge memo (no Slack, no mercy)" },
                { time: "12:30", task: "Lunch with the Geneva vault lead — keep it to 55 min" },
                { time: "15:00", task: "VIP allocation review · close 3 holds" },
                { time: "19:00", task: "Walk · phone in airplane mode · win the evening" },
            ],
            [
                { time: "08:00", task: "Two glasses of water before the inbox. Non-negotiable." },
                { time: "10:00", task: "Concierge stand-up (15 min, standing, no muffins)" },
                { time: "11:30", task: "Patek waitlist triage · approve 2 escalations" },
                { time: "14:00", task: "90-min deep block · drafting partner brief" },
                { time: "17:30", task: "Inbox sweep · respond only to T1 clients" },
            ],
            [
                { time: "07:15", task: "Stretch + 10 pages of fiction (yes, fiction)" },
                { time: "09:30", task: "Pricing council with Omni · expect numbers, bring opinions" },
                { time: "12:00", task: "Lunch solo · phone face-down · this is therapy" },
                { time: "13:30", task: "Cellar audit walk-through with the vault team" },
                { time: "20:00", task: "Dinner reservation · La Réserve · table 7, your favourite" },
            ],
        ],
    },
    expense: {
        openers: [
            "Money talk — my second favourite genre after gossip.",
            "Numbers are pretty when they behave. Let's check if they're behaving.",
            "I love a good ledger. It's a diary but with consequences.",
        ],
        closers: [
            "I'll have Omni redraw the table below — feel free to argue with the columns.",
            "If the burn rate offends you, blame the COGS line. It usually deserves it.",
            "I'll keep an eye on the flagged row. It's giving me 'we should call legal' energy.",
        ],
        schedules: [
            [
                { time: "Now", task: "Glance at the refreshed expense grid below" },
                { time: "+15m", task: "Approve the two pending validations" },
                { time: "+1h", task: "Sign off on Geneva restock PO" },
            ],
        ],
    },
    security: {
        openers: [
            "Aegis is twitchy today, so I'll keep this tight.",
            "Security stuff. Boring until it isn't — and then it really, really isn't.",
            "Locks, keys, vibes — let's check all three.",
        ],
        closers: [
            "Check the Aegis terminal below for the fresh signatures.",
            "If anything in red appears, page me and pour something stiff.",
            "I'll behave. For now.",
        ],
        schedules: [
            [
                { time: "Now", task: "Rotate signing key (Aegis already queued it)" },
                { time: "+5m", task: "Review ACL diff for the concierge scope" },
                { time: "+30m", task: "Sign off on the quarantine report" },
            ],
        ],
    },
    product: {
        openers: [
            "Taste detected. Let's allocate accordingly.",
            "Oh, a *piece*. I love when we talk about pieces.",
            "You have an eye. I have a vault. Let's collaborate.",
        ],
        closers: [
            "I'll pencil a private viewing — verbal hold, no pressure.",
            "Pair it with the Sancerre we love. Trust me, or don't.",
            "Want me to draft the white-glove delivery note now?",
        ],
        schedules: [
            [
                { time: "Now", task: "Hold one unit · 24h verbal" },
                { time: "+2h", task: "Brief the courier · gloves, foam, signature only" },
                { time: "Tonight", task: "Send the client a moodboard — not a hard sell" },
            ],
        ],
    },
    general: {
        openers: [
            "You spoke, I listened. Here's what I'd do with your next four hours.",
            "Vague brief, confident response — my favourite kind of energy.",
            "Right. Let's invent some structure out of thin air, shall we?",
        ],
        closers: [
            "If this is wrong, say so in five words. I'll iterate.",
            "I'll keep a soft eye on the day — ping me when reality drifts.",
            "Now go be insufferably productive.",
        ],
        schedules: [
            [
                { time: "Next 30m", task: "One micro-decision that's been hovering" },
                { time: "+1h", task: "One creative block · phone in another room" },
                { time: "+3h", task: "One conversation you've been avoiding" },
            ],
        ],
    },
};
const FLOW_BY_INTENT = {
    schedule: [
        { step: "Probe", detail: "sentiment + calendar density" },
        { step: "Cluster", detail: "deep blocks vs admin slop" },
        { step: "Stage", detail: "5-block ladder · synced with Omni" },
        { step: "Hand-off", detail: "Aegis countersigns the policy" },
    ],
    expense: [
        { step: "Snapshot", detail: "ledger pull · 24h window" },
        { step: "Diff", detail: "burn deltas vs baseline" },
        { step: "Score", detail: "anomaly + cost-center weight" },
        { step: "Commit", detail: "row appended · audit trail open" },
    ],
    security: [
        { step: "Mint", detail: "fresh JWT · 900s ttl" },
        { step: "Scope", detail: "ACL diff vs concierge tier" },
        { step: "Hash", detail: "session fingerprint = sha256" },
        { step: "Seal", detail: "Aegis terminal mirrored" },
    ],
    product: [
        { step: "Lookup", detail: "vault SKU · stock posture" },
        { step: "Valuate", detail: "margin + sell-through model" },
        { step: "Pair", detail: "concierge upsell + courier brief" },
        { step: "Sign", detail: "Aegis stamps the allocation" },
    ],
    general: [
        { step: "Listen", detail: "intent inference" },
        { step: "Synthesize", detail: "3 micro-decisions" },
        { step: "Stage", detail: "block ladder · 4 steps" },
        { step: "Confirm", detail: "policy + ledger consistent" },
    ],
};
export function makeConciergeReply(_prompt, intent, complexity = "standard") {
    const bank = CONCIERGE_BANKS[intent];
    const o = nextIndex(`con_o_${intent}`, bank.openers.length);
    const c = nextIndex(`con_c_${intent}`, bank.closers.length);
    const s = nextIndex(`con_s_${intent}`, bank.schedules.length);
    const reply = {
        kind: "standard",
        opener: bank.openers[o],
        closer: bank.closers[c],
        schedule: bank.schedules[s],
        warmth: 0.78 + Math.random() * 0.2,
    };
    if (complexity === "macro") {
        reply.badges = [
            { label: `intent · ${intent}`, tone: "violet" },
            { label: "scope · enterprise", tone: "amber" },
            { label: "policy · tier_1", tone: "emerald" },
            { label: `priority · P${1 + rand(2)}`, tone: "rose" },
        ];
        reply.flow = FLOW_BY_INTENT[intent];
    }
    return reply;
}
const OMNI_HEADLINES = {
    expense: [
        "Burn vector recalculated. The numbers prefer you today.",
        "Ledger refresh complete — one cost center is being dramatic.",
        "Margins held. Marketing is, as usual, overspending.",
    ],
    schedule: [
        "Cross-checked your schedule against the burn rate. Verdict: viable.",
        "Time-cost analysis: your morning block is worth €4,800/hr. Defend it.",
        "Calendar density correlates with revenue +0.31. Keep it tight.",
    ],
    security: [
        "Compliance hit on the ledger — Aegis countersigned every line.",
        "Audit cost ticking up; still well inside the governance envelope.",
        "No financial anomalies tied to today's auth events.",
    ],
    product: [
        "Unit economics on this SKU are flattering — 28-day sell-through projected.",
        "Margin holds even after white-glove logistics. Recommend the buy.",
        "Restock horizon is tight. If we don't reorder this week, we lose the window.",
    ],
    general: [
        "Pulled a clean snapshot — three metrics worth your attention.",
        "Synthesized the ledger into something a human can read in 9 seconds.",
        "I refreshed the grid below. Look at it. Love it. Argue with it.",
    ],
};
const COST_CENTERS = ["CC-110 · Revenue", "CC-204 · Inventory", "CC-301 · COGS", "CC-902 · Governance", "CC-415 · Concierge Ops"];
const SOURCES = ["Geneva Vault — Logistics", "Stripe · Concierge Tier", "Bordeaux Estates · COGS", "Aegis Audit Retainer", "Concierge VIP Reservation", "Hermès Paris · Restock", "Patek Service Center"];
const STATUSES = ["Approved", "Pending", "Flagged"];
let _txCounter = 8900;
export function makeOmniReply(prompt, intent, complexity = "standard") {
    const heads = OMNI_HEADLINES[intent];
    const headline = heads[nextIndex(`omni_h_${intent}`, heads.length)];
    // Three fresh metrics; each query rerolls within plausible ranges.
    const burn = -(8000 + rand(48000));
    const conv = (3 + Math.random() * 4).toFixed(2);
    const atv = 6800 + rand(8400);
    const metrics = [
        { label: "Burn (24h)", value: `−€${Math.abs(burn).toLocaleString()}`, delta: `${(Math.random() * 6 - 3).toFixed(1)}%`, up: burn > -25000 },
        { label: "Conversion", value: `${conv}%`, delta: `${(Math.random() * 1.4).toFixed(2)}pp`, up: Math.random() > 0.3 },
        { label: "Avg Ticket", value: `€${atv.toLocaleString()}`, delta: `${(Math.random() * 9 - 2).toFixed(1)}%`, up: Math.random() > 0.4 },
    ];
    // Fresh ledger row — different every call.
    _txCounter += 1;
    const positive = intent === "product" || (intent === "general" && Math.random() > 0.5);
    const amount = positive ? 4800 + rand(140000) : -(2400 + rand(58000));
    const newExpense = {
        id: `tx_${_txCounter}`,
        source: SOURCES[rand(SOURCES.length)] + (prompt ? ` · "${prompt.slice(0, 24)}${prompt.length > 24 ? "…" : ""}"` : ""),
        costCenter: COST_CENTERS[rand(COST_CENTERS.length)],
        agentCode: `OMNI-VLD-${(rand(900) + 100).toString()}`,
        amount,
        status: STATUSES[rand(STATUSES.length)],
        date: new Date().toISOString().slice(0, 10),
    };
    const out = { headline, metrics, newExpense };
    if (complexity === "macro") {
        // Compact conversion funnel (rendered as horizontal pipeline).
        const top = 12000 + rand(8000);
        const stages = [
            { stage: "Inbound", v: top },
            { stage: "Qualified", v: Math.floor(top * (0.55 + Math.random() * 0.15)) },
            { stage: "Hold", v: Math.floor(top * (0.28 + Math.random() * 0.1)) },
            { stage: "Closed", v: Math.floor(top * (0.12 + Math.random() * 0.06)) },
        ];
        out.funnel = stages.map((s) => ({ stage: s.stage, value: s.v, pct: Math.round((s.v / top) * 100) }));
        // Mini cost-center table — five rows, distinct each call.
        const statuses = ["OK", "WATCH", "FLAG"];
        out.table = COST_CENTERS.slice(0, 5).map((cc) => {
            const spend = 4000 + rand(38000);
            const varPct = (Math.random() * 14 - 6).toFixed(1);
            const status = Number(varPct) > 6 ? "FLAG" : Number(varPct) > 2 ? "WATCH" : statuses[rand(3)];
            return { center: cc, spend: `€${spend.toLocaleString()}`, variance: `${varPct}%`, status };
        });
    }
    return out;
}
const AEGIS_BANNERS = [
    "Signed and sealed. Nobody's touching the ledger without my say-so.",
    "Auth handshake clean. No anomalies, no drama, no waste.",
    "Vector mutated. Compliance still in the green zone.",
    "Tokens rotated · session re-anchored · we are tidy.",
    "Scope reissued. Old tokens revoked before the kettle boiled.",
];
export function makeAegisReply(prompt, intent, complexity = "standard") {
    const bidx = nextIndex("aeg_b", AEGIS_BANNERS.length);
    const sessionId = hex(8);
    const jwt = `eyJhbGciOiJIUzI1NiJ9.${hex(22)}.${hex(28)}`;
    const sha = `sha256:${hex(8)}…${hex(6)}`;
    const fingerprint = `${hex(4)}-${hex(4)}-${hex(4)}-${hex(4)}`;
    // Distinct scope sets so the line is never identical.
    const SCOPES = [
        "concierge.read", "concierge.write", "ledger.read", "ledger.write",
        "vault.read", "vault.write", "audit.read", "admin.rotate", "sentiment.probe",
    ];
    const scopes = pickN(SCOPES, 3 + rand(2));
    const events = [
        { kind: "TOKEN", line: `mint jwt → ${jwt} · ttl=900s` },
        { kind: "HASH", line: `${sha} · session=${sessionId} · fp=${fingerprint}` },
        { kind: "ACL", line: `grant → [${scopes.join(", ")}]` },
    ];
    if (intent === "security" || /inject|breach|attack|leak/i.test(prompt)) {
        events.push({
            kind: "QUARANTINE",
            line: `flagged payload "${prompt.slice(0, 28)}…" → /dev/null · client safe`,
        });
    }
    if (complexity === "macro") {
        events.push({ kind: "ACL", line: `revoke prior → ${pickN(SCOPES, 2).join(", ")} · ttl=0` });
        events.push({ kind: "HASH", line: `merkle root = ${hex(10)} · ledger depth=${1200 + rand(900)}` });
        events.push({ kind: "TOKEN", line: `rotate kid → kid_${hex(6)} · prev sealed` });
    }
    return { banner: AEGIS_BANNERS[bidx], events };
}
