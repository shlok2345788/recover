"use client";

import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Cloud,
  FileCheck2,
  Fingerprint,
  Globe2,
  Headphones,
  IndianRupee,
  Languages,
  LockKeyhole,
  MapPin,
  MoreHorizontal,
  Navigation,
  Phone,
  Play,
  RefreshCw,
  Route,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Siren,
  Smartphone,
  Wifi,
  X,
  Scale,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  appendAuditEvent,
  type AuditEvent,
  sha256,
} from "@/lib/auditChain";
import {
  initialCases,
  type BorrowerCase,
} from "@/lib/data";
import { RestructureHub } from "./components/RestructureHub";
import { NdcModal } from "./components/NdcModal";
import { RecoverLogo } from "./components/RecoverLogo";

type View = "manager" | "restructure" | "agent" | "borrower";
type Language = "en" | "hi" | "mr";

const STORAGE_KEY = "recoveriq-demo-v2";
const formatINR = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const shortHash = (hash: string) => `${hash.slice(0, 12)}…${hash.slice(-8)}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Avatar({ initials, small = false }: { initials: string; small?: boolean }) {
  return <span className={`avatar${small ? " avatar-small" : ""}`}>{initials}</span>;
}

function StatusBadge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function RiskBar({ score }: { score: number }) {
  const tone = score >= 70 ? "danger" : score >= 50 ? "warning" : "safe";
  return (
    <span className="risk-wrap">
      <span className="risk-track"><span className={`risk-fill risk-${tone}`} style={{ width: `${score}%` }} /></span>
      <strong className={`risk-number text-${tone}`}>{score}</strong>
    </span>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-icon-${tone}`}>{icon}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-note"><span className={`dot dot-${tone}`} />{note}</div>
    </article>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("manager");
  const [cases, setCases] = useState<BorrowerCase[]>(initialCases);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [ready, setReady] = useState(false);
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState("");
  const [query, setQuery] = useState("");
  const [summary, setSummary] = useState("");
  const [routeOptimized, setRouteOptimized] = useState(false);
  const [policyBlocked, setPolicyBlocked] = useState(false);
  const [testPolicy, setTestPolicy] = useState(false);
  const [online, setOnline] = useState(true);
  const [checkedIn, setCheckedIn] = useState(false);
  const [voicePlayed, setVoicePlayed] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [paymentMode, setPaymentMode] = useState<"full" | "split" | "promise">("full");
  const [borrowerCaseId, setBorrowerCaseId] = useState("RIQ-2048");
  const [payOpen, setPayOpen] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [receipt, setReceipt] = useState("");
  const [sosOpen, setSosOpen] = useState(false);
  const [chainIntegrity, setChainIntegrity] = useState<boolean | null>(null);
  const [tamperSimulated, setTamperSimulated] = useState(false);
  const [tourRunning, setTourRunning] = useState(false);
  const [tourMessage, setTourMessage] = useState("");
  const [tourStep, setTourStep] = useState(0);
  const [ndcData, setNdcData] = useState<{
    borrower: BorrowerCase;
    settlementAmount: number;
    waivedAmount: number;
  } | null>(null);
  const eventsRef = useRef<AuditEvent[]>([]);
  const eventQueueRef = useRef<Promise<void>>(Promise.resolve());

  const selected = cases.find((item) => item.id === selectedCase) ?? null;
  const rajesh = cases.find((item) => item.id === "RIQ-2048") ?? initialCases[0];
  const borrowerCase = cases.find((item) => item.id === borrowerCaseId) ?? rajesh;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          cases?: BorrowerCase[];
          events?: AuditEvent[];
        };
        if (parsed.cases?.length) {
          const merged = initialCases.map((init) => {
            const found = parsed.cases?.find((c) => c.id === init.id);
            return found ? { ...init, ...found } : init;
          });
          setCases(merged);
        }
        if (parsed.events?.length) {
          eventsRef.current = parsed.events;
          setEvents(parsed.events);
        }
      }
    } catch (error) {
      console.error("Could not restore RecoverIQ demo state.", error);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cases, events }));
  }, [cases, events, ready]);

  useEffect(() => {
    if (!ready || events.length > 0) return;
    let active = true;
    const seed = async () => {
      let next: AuditEvent[] = [];
      for (const [caseId, label, detail] of [
        ["RIQ-2048", "Case created", "Loan account imported from Maharashtra NBFC portfolio"],
        ["RIQ-2048", "AI risk scored", "Risk 78/100 · routed to Field Visit"],
        ["RIQ-2048", "Visit notice sent", "Borrower notified 24 hours before visit"],
        ["RIQ-2052", "Hardship flagged", "Medical hardship disclosed · digital-first support"],
        ["RIQ-2056", "Visit flagged", "Impossible travel detected · GPS check held for review"],
        ["RIQ-2064", "WhatsApp nudge sent", "Digital self-cure reminder delivered"],
        ["RIQ-2070", "Payment settled", "Digital repayment received · case closed"],
      ] as const) {
        next = await appendAuditEvent(next, { caseId, label, detail });
      }
      if (active) {
        eventsRef.current = next;
        setEvents(next);
      }
    };
    void seed();
    return () => { active = false; };
  }, [ready, events.length]);

  const addEvent = useCallback((caseId: string, label: string, detail: string, locked = false) => {
    const queued = eventQueueRef.current.then(async () => {
      const next = await appendAuditEvent(eventsRef.current, { caseId, label, detail, locked });
      eventsRef.current = next;
      setEvents(next);
    });
    eventQueueRef.current = queued;
    return queued;
  }, []);

  const updateCase = useCallback((caseId: string, change: Partial<BorrowerCase>) => {
    setCases((current) => current.map((item) => item.id === caseId ? { ...item, ...change } : item));
  }, []);

  const visibleCases = useMemo(() => cases.filter((item) => {
    if (activeFilter === "high") return item.risk >= 60 || item.amount >= 50000;
    if (activeFilter === "gps") return item.flag?.toLowerCase().includes("travel") ?? false;
    if (activeFilter === "hardship") return item.status === "Hardship";
    if (activeFilter === "blocks") return false;
    return true;
  }), [activeFilter, cases]);

  const runQuery = (text: string) => {
    setQuery(text);
    setActiveFilter(text.includes("high-risk") ? "high" : text.includes("spoofing") ? "gps" : text.includes("hardship") ? "hardship" : text.includes("blocks") ? "blocks" : "");
    setSummary(
      text.includes("high-risk") ? "2 accounts meet the high-risk / ₹50,000+ rule and are routed to field follow-up."
        : text.includes("spoofing") ? "1 visit has an impossible-travel signal. The field check is held for supervisor review."
          : text.includes("hardship") ? "Sunita Deshmukh has a medical hardship flag and is eligible for a respectful restructuring conversation."
            : "Compliance blocks recorded today: " + events.filter((event) => event.locked).length + ". Every blocked action is retained in the audit chain.",
    );
  };

  const simulatePolicyBlock = async () => {
    setPolicyBlocked(true);
    setTestPolicy(true);
    setSummary("Blocked: attempted collection call at 8:15 PM falls outside the permitted 8:00 AM–7:00 PM contact window.");
    await addEvent("RIQ-2048", "Policy block · locked", "Outbound call blocked at 8:15 PM · RBI conduct window 8:00 AM–7:00 PM", true);
  };

  const verifyChain = async () => {
    let valid = true;
    for (let index = 0; index < events.length; index += 1) {
      const item = events[index];
      if (item.tampered) { valid = false; break; }
      const expectedPrev = index ? events[index - 1].hash : "0".repeat(64);
      if (item.prevHash !== expectedPrev) { valid = false; break; }
      const actual = await sha256(JSON.stringify({
        caseId: item.caseId,
        label: item.label,
        detail: item.detail,
        timestamp: item.timestamp,
        prevHash: item.prevHash,
      }));
      if (actual !== item.hash) { valid = false; break; }
    }
    setChainIntegrity(valid);
  };

  const simulateTamper = () => {
    setEvents((current) => {
      const next = current.map((event, index) => index === 1 ? { ...event, detail: `${event.detail} [edited]`, tampered: true } : event);
      eventsRef.current = next;
      return next;
    });
    setTamperSimulated(true);
    setChainIntegrity(false);
  };

  const playVoiceNote = async () => {
    setVoiceLoading(true);
    setVoicePlayed(false);
    await wait(800);
    setVoiceLoading(false);
    setVoicePlayed(true);
    await addEvent("RIQ-2048", "Voice note transcribed", "Marathi/Hindi · 0.94 confidence · promise ₹20,000 this Friday · cooperative / hardship");
  };

  const completePayment = async () => {
    const receiptId = `RIQ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setReceipt(receiptId);
    setPaymentDone(true);
    setPayOpen(false);
    updateCase(borrowerCase.id, { status: "Paid" });
    await addEvent(borrowerCase.id, "Payment settled", `${formatINR(paymentMode === "split" ? Math.round(borrowerCase.amount / 3) : borrowerCase.amount)} via UPI · receipt ${receiptId}`);
  };

  const startTour = async () => {
    if (tourRunning) return;
    setTourRunning(true);
    setTourStep(1);
    setActiveFilter("high");
    setView("manager");
    setTourMessage("1 / 5 · Portfolio triage — high-risk cases route to a field visit.");
    await wait(3200);
    setTourStep(2);
    setTourMessage("2 / 5 · Conduct guardrail — testing an 8:15 PM call.");
    await simulatePolicyBlock();
    await wait(3400);
    setTourStep(3);
    setView("agent");
    setTourMessage("3 / 5 · Field agent — transcribing a borrower voice note.");
    await wait(1300);
    await playVoiceNote();
    await wait(3500);
    setTourStep(4);
    setView("borrower");
    setBorrowerCaseId("RIQ-2048");
    setPaymentMode("full");
    setTourMessage("4 / 5 · Self-cure portal — completing a simulated UPI payment.");
    await wait(2400);
    setPayOpen(true);
    await wait(1200);
    await completePayment();
    await wait(2500);
    setTourStep(5);
    setView("manager");
    setSelectedCase("RIQ-2048");
    setTourMessage("5 / 5 · Audit chain — settlement hash recorded and integrity verified.");
    await wait(2200);
    await verifyChain();
    await wait(2800);
    setTourRunning(false);
    setTourMessage("");
    setTourStep(0);
  };

  const chooseView = (nextView: View) => {
    setView(nextView);
    setSelectedCase(null);
  };

  const managerView = (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow">PORTFOLIO OVERVIEW <span className="eyebrow-dot" /> MONDAY, 18 NOV 2026</div>
          <h1>Compliance command center</h1>
          <p>Ethical recovery, with every decision explainable and every action accountable.</p>
        </div>
        <button className="button button-outline" onClick={() => { setActiveFilter(""); setSummary(""); setQuery(""); }}><RefreshCw size={15} /> Refresh portfolio</button>
      </section>

      <section className="metric-grid">
        <MetricCard icon={<IndianRupee size={18} />} label="Total portfolio at risk" value="₹2.35 Cr" note="Across 1,284 active accounts" tone="navy" />
        <MetricCard icon={<ArrowUpRight size={18} />} label="Digital self-cure rate" value="64.2%" note="↑ 8.4% vs. last month" tone="green" />
        <MetricCard icon={<MapPin size={18} />} label="Geo-verified visits" value="98.4%" note="126 of 128 visits verified" tone="blue" />
        <MetricCard icon={<ShieldCheck size={18} />} label="RBI conduct score" value="100%" note="All controls operational" tone="green" />
        {/* <MetricCard icon={<Fingerprint size={18} />} label="Audit chain status" value="VERIFIED" note="SHA-256 · tamper-evident" tone="green" /> */}
      </section>

      <section className="query-panel">
        <div className="query-heading"><div className="query-icon"><Search size={16} /></div><div><strong>Ask your portfolio</strong><span>Natural-language insights, grounded in your live case data</span></div></div>
        <div className="query-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === "Enter" && runQuery(query)} placeholder="Ask a question about your portfolio..." /><button className="button button-primary button-small" onClick={() => runQuery(query || "Show high-risk cases ≥ ₹50k")}>Ask Kithara <ArrowRight size={14} /></button></div>
        <div className="query-chips">
          {["Show high-risk cases ≥ ₹50k", "Which visits were flagged for GPS spoofing?", "Show borrowers eligible for hardship restructuring", "Audit compliance blocks today"].map((item) =>
            <button key={item} className={`query-chip${query === item ? " query-chip-active" : ""}`} onClick={() => runQuery(item)}>{item}</button>)}
        </div>
        {summary && <div className="ai-summary"><div className="summary-mark"><Activity size={15} /></div><div><strong>Portfolio insight</strong><p>{summary}</p></div><button aria-label="Clear insight" onClick={() => { setSummary(""); setActiveFilter(""); setQuery(""); }}><X size={15} /></button></div>}
      </section>

      <div className="main-grid">
        <section className="panel cases-panel">
          <div className="panel-heading">
            <div><h2>Case triage</h2><p>{activeFilter ? `${visibleCases.length} matching cases` : "Maharashtra NBFC · 6 active accounts"}</p></div>
            <div className="panel-heading-actions"><span className="live-indicator"><i /> Live</span><button className="icon-button" aria-label="More case options"><MoreHorizontal size={19} /></button></div>
          </div>
          <div className="table-scroll">
            <table>
              <thead><tr><th>BORROWER</th><th>OVERDUE</th><th>DPD</th><th>RISK SCORE</th><th>NEXT BEST ACTION</th><th>STATUS</th><th /></tr></thead>
              <tbody>
                {visibleCases.map((item) => (
                  <tr key={item.id} className={selectedCase === item.id ? "row-selected" : ""}>
                    <td><button className="borrower-cell" onClick={() => { setSelectedCase(item.id); setChainIntegrity(null); setTamperSimulated(false); }}><Avatar initials={item.initials} small /><span><strong>{item.name}</strong><small>{item.id} · {item.city}</small></span></button></td>
                    <td className="amount-cell">{formatINR(item.amount)}</td>
                    <td><span className="tabular">{item.dpd}</span><small className="cell-caption">days</small></td>
                    <td><RiskBar score={item.risk} /><button className="why-link" onClick={() => setSelectedCase(selectedCase === item.id ? null : item.id)}>Why this score?</button></td>
                    <td><span className={`route-label ${item.channel === "Field Visit" ? "route-field" : "route-digital"}`}><span className="route-dot" />{item.channel}</span></td>
                    <td><StatusBadge tone={item.status === "Paid" ? "green" : item.status === "Hardship" ? "amber" : item.status === "Flagged" ? "red" : "blue"}>{item.status}</StatusBadge></td>
                    <td><button className="row-chevron" aria-label={`Open ${item.name} audit`} onClick={() => { setSelectedCase(item.id); setChainIntegrity(null); }}><ChevronRight size={16} /></button></td>
                  </tr>
                ))}
                {visibleCases.length === 0 && <tr><td className="empty-row" colSpan={7}>No cases match this view. Try another portfolio question.</td></tr>}
              </tbody>
            </table>
          </div>
          {selected && <div className="score-breakdown">
            <div className="breakdown-title"><div><strong>Score breakdown · {selected.name}</strong><span>Explainable scoring · model v2.4</span></div><button className="icon-button" onClick={() => setSelectedCase(null)} aria-label="Close score details"><X size={16} /></button></div>
            <div className="factor-list">
              <div><span>Days past due <small>{selected.dpd} DPD · 0.4 × DPD band</small></span><strong>+{Math.min(35, Math.round(selected.dpd * 0.4))}</strong></div>
              <div><span>Payment history <small>{selected.history} late / missed payments</small></span><strong>+{Math.min(24, selected.history)}</strong></div>
              <div><span>Outstanding balance <small>{selected.amount >= 50000 ? "≥ ₹50,000 threshold met" : "Below ₹50,000 threshold"}</small></span><strong>{selected.amount >= 50000 ? "+20" : "+8"}</strong></div>
              <div><span>Broken promises <small>{selected.promises} recorded promise(s)</small></span><strong>+{selected.promises * 8}</strong></div>
            </div>
            <div className="breakdown-foot"><span>Resulting score</span><RiskBar score={selected.risk} /><span className="breakdown-route">{selected.risk >= 60 || selected.amount >= 50000 ? "Field Visit" : "WhatsApp Digital Nudge"}</span></div>
          </div>}
          <div className="panel-footer"><span>Showing {visibleCases.length} of 6 accounts</span><span>Last synced just now <CheckCircle2 size={13} /></span></div>
        </section>

        <section className="panel map-panel">
          <div className="panel-heading map-heading">
            <div><h2>Field operations</h2><p>Maharashtra · 3 city clusters</p></div>
            <button className={`toggle${routeOptimized ? " toggle-on" : ""}`} onClick={() => setRouteOptimized(!routeOptimized)} aria-label="Optimize field route"><span /><span>Optimize route</span></button>
          </div>
          <div className="map-canvas">
            <div className="map-water water-one" /><div className="map-water water-two" />
            <div className="map-road road-main" /><div className="map-road road-cross" /><div className="map-road road-diagonal" />
            <div className="map-route-line" />
            <div className="map-pin pin-mumbai"><span className="pin-dot pin-red" /><span className="pin-copy"><b>Mumbai</b><small>2 visits</small></span></div>
            <div className="map-pin pin-thane"><span className="pin-dot pin-amber" /><span className="pin-copy"><b>Thane</b><small>1 flagged</small></span></div>
            <div className="map-pin pin-pune"><span className="pin-dot pin-green" /><span className="pin-copy"><b>Pune</b><small>2 cases</small></span></div>
            <span className="map-city city-navi">NAVI MUMBAI</span><span className="map-city city-lonavala">LONAVALA</span>
            {routeOptimized && <div className="route-optimized-note"><Route size={13} /> Optimized · 3 stops · 42 km</div>}
            <div className="map-zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>
          </div>
          <div className="map-legend"><span><i className="legend-red" />High risk</span><span><i className="legend-amber" />Review needed</span><span><i className="legend-green" />Verified</span></div>
          <div className={`gps-alert${tamperSimulated ? " gps-alert-error" : ""}`}>
            <div className="gps-icon"><Navigation size={16} /></div>
            <div><strong>{tamperSimulated ? "GPS integrity alert" : "Visit integrity check"}</strong><p>{tamperSimulated ? "Impossible-travel signal detected · supervisor review required" : "Location, notice and travel time checked at every visit"}</p></div>
            <button className="button button-outline button-small" onClick={() => { updateCase("RIQ-2056", { status: "Flagged", flag: "Impossible-travel visit" }); setTamperSimulated(true); void addEvent("RIQ-2056", "GPS spoofing flagged", "Impossible travel between visit check-ins · check-in blocked", true); }}>{tamperSimulated ? "Flagged" : "Simulate fake GPS"}</button>
          </div>
        </section>
      </div>

      <div className="lower-grid">
        <section className="panel guardrail-panel">
          <div className="panel-heading">
            <div className="heading-with-icon"><div className="heading-icon"><ShieldCheck size={17} /></div><div><h2>Conduct guardrails</h2><p>RBI conduct controls · effective 1 Jan 2027</p></div></div>
            <StatusBadge tone="green"><span className="badge-dot" />Policy active</StatusBadge>
          </div>
          <div className="guardrail-controls">
            <div className="guardrail-row"><span><Clock3 size={15} />Contact window</span><strong>8:00 AM – 7:00 PM</strong><StatusBadge tone="green">Enforced</StatusBadge></div>
            <div className="guardrail-row"><span><BadgeCheck size={15} />IIBF DRA certification</span><strong>Verified · DRA-MH-48291</strong><StatusBadge tone="green">Valid</StatusBadge></div>
            <div className="guardrail-row"><span><Bell size={15} />Advance visit notice</span><strong>{rajesh.noticeSent ? "Sent · 24h before visit" : "Required before visit"}</strong><StatusBadge tone={rajesh.noticeSent ? "green" : "amber"}>{rajesh.noticeSent ? "Compliant" : "Pending"}</StatusBadge></div>
            <div className="guardrail-row"><span><Phone size={15} />Daily contact cap</span><strong>2 of 3 attempts today</strong><StatusBadge tone="green">Within limit</StatusBadge></div>
          </div>
          <div className={`policy-test${policyBlocked ? " policy-test-blocked" : ""}`}>
            <div><strong>{policyBlocked ? "Action blocked · rule recorded" : "Test a policy block"}</strong><span>{policyBlocked ? "RBI conduct window violation · 8:15 PM call prevented" : "Try an 8:15 PM call to see the guardrail in action"}</span></div>
            <button className="button button-danger-outline button-small" onClick={() => void simulatePolicyBlock()}>{policyBlocked ? <Check size={14} /> : <ShieldAlert size={14} />}{policyBlocked ? "Blocked" : "Test policy block"}</button>
          </div>
          <label className="policy-toggle"><input type="checkbox" checked={testPolicy} onChange={(event) => setTestPolicy(event.target.checked)} /><span className="switch-ui" />Enable test mode <small>Simulate out-of-policy actions</small></label>
        </section>

        <section className="panel audit-panel">
          <div className="panel-heading">
            <div className="heading-with-icon"><div className="heading-icon heading-icon-green"><Fingerprint size={17} /></div><div><h2>Audit chain inspector</h2><p>Append-only · SHA-256 linked records</p></div></div>
            <button className="button button-outline button-small" onClick={() => void verifyChain()}><ShieldCheck size={14} />Verify chain</button>
          </div>
          {chainIntegrity !== null && <div className={`chain-result${chainIntegrity ? "" : " chain-result-error"}`}><span>{chainIntegrity ? <CheckCircle2 size={15} /> : <ShieldAlert size={15} />}</span>{chainIntegrity ? "Chain integrity verified · no record alterations" : "Integrity check failed · altered record detected"}</div>}
          <div className="audit-events">
            {events.slice(-4).reverse().map((event) => (
              <div className={`audit-event${event.locked ? " audit-event-locked" : ""}`} key={event.id}>
                <span className={`timeline-node${event.locked ? " node-red" : ""}`} />
                <div className="audit-event-copy"><strong>{event.label}</strong><span>{event.detail}</span></div>
                <code>{shortHash(event.hash)}</code>
              </div>
            ))}
            {events.length === 0 && <div className="audit-loading">Securing event chain…</div>}
          </div>
          <div className="audit-footer"><span><LockKeyhole size={13} /> {events.length} immutable records</span><button className="link-button" onClick={simulateTamper}>Simulate tamper attempt</button></div>
        </section>
      </div>
    </>
  );

  const agentView = (
    <section className="role-page">
      <div className="page-heading role-heading">
        <div><div className="eyebrow">FIELD OPERATIONS <span className="eyebrow-dot" /> AGENT APP</div><h1>Field agent workspace</h1><p>One secure workflow for compliant, respectful doorstep collections.</p></div>
        <div className={`sync-status${online ? "" : " sync-offline"}`}><span className="sync-dot" />{online ? "Online · Synced just now" : "Offline · Queueing in IndexedDB"}</div>
      </div>
      <div className="agent-layout">
        <div className="phone-shell agent-phone">
          <div className="phone-notch" />
          <div className="phone-screen">
            <div className="mobile-statusbar"><span>9:41</span><span><Signal size={13} /><Wifi size={13} /><span className="battery"><i /></span></span></div>
            <div className="agent-mobile-header"><div><span className="mobile-kicker">RECOVERIQ FIELD</span><h2>Good morning, Amit</h2></div><button className="mobile-circle-button" onClick={() => setOnline(!online)} aria-label="Toggle connection">{online ? <Wifi size={16} /> : <Cloud size={16} />}</button></div>
            <div className="shift-card"><div className="shift-icon"><Clock3 size={17} /></div><div><strong>Shift active</strong><span>08:00 AM – 07:00 PM · 05h 42m left</span></div><span className="shift-live">LIVE</span></div>
            <div className="agent-cert"><div className="cert-check"><BadgeCheck size={17} /></div><div><strong>IIBF DRA Certified</strong><span>Certificate ID · DRA-MH-48291</span></div><CheckCircle2 size={16} /></div>
            <div className="mobile-section-title"><span>Today&apos;s assigned visit</span><span className="text-muted">1 of 3</span></div>
            <div className="visit-card">
              <div className="visit-person"><Avatar initials={rajesh.initials} /><span><strong>{rajesh.name}</strong><small>Case {rajesh.id} · {rajesh.city}</small></span><button className="icon-button"><MoreHorizontal size={18} /></button></div>
              <div className="visit-address"><MapPin size={15} /><span>{rajesh.area}, {rajesh.city}, Maharashtra</span><button className="link-button">Directions</button></div>
              <div className="visit-detail-grid"><div><small>OVERDUE</small><strong>{formatINR(rajesh.amount)}</strong></div><div><small>DAYS PAST DUE</small><strong>{rajesh.dpd} days</strong></div></div>
              <div className="notice-check"><CheckCircle2 size={15} /><span>24-hour borrower notice confirmed</span></div>
              <button className={`button checkin-button${checkedIn ? " checkin-done" : ""}`} onClick={() => { setCheckedIn(true); updateCase("RIQ-2048", { geoVerified: true }); void addEvent("RIQ-2048", "Geo-verified check-in", "GPS radius verified · 24-hour borrower notice confirmed · agent DRA-MH-48291"); }}>{checkedIn ? <><CheckCircle2 size={16} /> Geo-verified · Check-in complete</> : <><MapPin size={16} /> Geo-verified check-in</>}</button>
            </div>
            <button className="id-card-button" onClick={() => setSelectedCase(selectedCase === "id-card" ? null : "id-card")}><div className="id-card-icon"><FileCheck2 size={18} /></div><span><strong>Show RBI authorisation &amp; ID</strong><small>Present official agent identification</small></span><ChevronRight size={17} /></button>
            {selectedCase === "id-card" && <div className="official-id"><div className="id-top"><ShieldCheck size={20} /><span>AUTHORISED RECOVERY AGENT</span></div><strong>Amit Kulkarni</strong><span>DRA ID: DRA-MH-48291</span><span>Agency: Glory Financial Services</span><span>Authorised by Maharashtra NBFC</span><small>For borrower verification only · Valid through 31 Mar 2027</small></div>}
            <div className="mobile-section-title voice-title"><span>Voice-to-case</span><span className="voice-secure"><LockKeyhole size={11} /> Secure</span></div>
            <div className="voice-card">
              <div className="voice-intro"><div className="voice-icon"><Headphones size={17} /></div><span><strong>WhatsApp voice note</strong><small>Hindi / Marathi · 00:14</small></span></div>
              <button className={`voice-play${voicePlayed ? " voice-play-done" : ""}`} onClick={() => void playVoiceNote()} disabled={voiceLoading}>{voiceLoading ? <RefreshCw size={15} className="spin" /> : voicePlayed ? <Check size={15} /> : <Play size={15} fill="currentColor" />}{voiceLoading ? "Transcribing audio…" : voicePlayed ? "Voice note processed" : "Play sample voice note"}</button>
              {voiceLoading && <div className="pipeline"><span>Audio</span><ArrowRight size={12} /><span>Sarvam / Whisper STT</span><ArrowRight size={12} /><span>LLM extraction</span></div>}
              {voicePlayed && <>
                <div className="waveform" aria-label="Audio waveform">{Array.from({ length: 32 }, (_, index) => <i key={index} style={{ height: `${8 + ((index * 17 + 13) % 21)}px` }} />)}</div>
                <p className="transcript">“Sir, medical kharcha aaya tha, is Friday tak ₹20,000 aur baaki next month bhar dunga.”</p>
                <div className="stt-confidence"><CheckCircle2 size={13} /> Sarvam / Whisper STT · 0.94 confidence</div>
                <div className="extraction-grid"><div><small>PROMISE AMOUNT</small><strong>₹20,000</strong></div><div><small>PROMISE DATE</small><strong>This Friday</strong></div><div><small>SENTIMENT</small><StatusBadge tone="amber">Cooperative · hardship</StatusBadge></div></div>
              </>}
            </div>
            <button className="sos-button" onClick={() => setSosOpen(true)}><Siren size={16} /> SOS emergency alert</button>
            <div className="mobile-safe-space" />
          </div>
        </div>
        <aside className="agent-side">
          <div className="panel side-panel"><div className="panel-heading"><div><h2>Agent safety &amp; compliance</h2><p>Verified identity · protected visits</p></div><ShieldCheck size={19} className="text-green" /></div>
            <div className="side-stat"><span className="side-stat-icon"><BadgeCheck size={16} /></span><span><small>IIBF DRA CERTIFICATE</small><strong>DRA-MH-48291 <StatusBadge tone="green">Verified</StatusBadge></strong></span></div>
            <div className="side-stat"><span className="side-stat-icon"><Clock3 size={16} /></span><span><small>ACTIVE SHIFT</small><strong>08:00 AM – 07:00 PM <StatusBadge tone="green">On duty</StatusBadge></strong></span></div>
            <div className="side-stat"><span className="side-stat-icon"><MapPin size={16} /></span><span><small>VISIT LOCATION</small><strong>{checkedIn ? "GPS verified · 18m radius" : "Andheri East · 2.4 km away"}</strong></span></div>
            <div className="side-stat"><span className="side-stat-icon"><Bell size={16} /></span><span><small>BORROWER NOTICE</small><strong>Sent 26 hours before visit <StatusBadge tone="green">Compliant</StatusBadge></strong></span></div>
            <div className="side-panel-footer"><LockKeyhole size={13} /> Check-in requires notice and GPS proximity validation.</div>
          </div>
          <div className="panel offline-panel"><div className="offline-heading"><div><Cloud size={18} /><strong>Offline-first sync</strong></div><button className={`toggle${online ? " toggle-on" : ""}`} onClick={() => setOnline(!online)}><span /><span>{online ? "Online" : "Offline"}</span></button></div><p>{online ? "All actions are securely synced. Switch offline to queue updates locally." : "Updates are queued locally and encrypted until your connection is restored."}</p><div className="sync-queue"><span>Pending actions</span><strong>{online ? "0" : checkedIn || voicePlayed ? "2" : "0"} queued</strong></div></div>
          <div className="panel respectful-note"><div><Shield size={17} /><strong>Respectful recovery, always</strong></div><p>Be courteous. Respect privacy. Never contact outside approved hours. Your safety and the borrower&apos;s dignity come first.</p></div>
        </aside>
      </div>
    </section>
  );

  const copy = {
    en: { tag: "SECURE SELF-CURE PORTAL", greeting: "Hello, Rajesh", sub: "Your loan details, clearly and securely.", loan: "LOAN ACCOUNT", due: "Total overdue", dueNote: "As of 18 November 2026", details: "Loan details", principal: "Overdue principal", fees: "Late charges", lender: "Authorised collection agency", grievance: "Grievance Redressal Officer", grievanceName: "Ms. Priya Nair", grievanceContact: "1800 120 0098 · grievance@mahanbfc.in", options: "Choose a repayment option", full: "Pay in full", split: "3-part hardship plan", promise: "Promise to pay", fullDetail: "Settle your complete outstanding balance today.", splitDetail: "Split your amount into three manageable payments.", promiseDetail: "Pick a date that works for you.", pay: "Pay now via UPI", payAmount: "Secure payment", assistance: "Need help? Speak to our support team", agency: "Glory Financial Services · Authorised recovery partner", receipt: "Your payment is confirmed" },
    hi: { tag: "सुरक्षित स्व-भुगतान पोर्टल", greeting: "नमस्ते, राजेश", sub: "आपके ऋण का विवरण, स्पष्ट और सुरक्षित।", loan: "ऋण खाता", due: "कुल बकाया", dueNote: "18 नवंबर 2026 तक", details: "ऋण का विवरण", principal: "बकाया मूलधन", fees: "विलंब शुल्क", lender: "अधिकृत संग्रह एजेंसी", grievance: "शिकायत निवारण अधिकारी", grievanceName: "सुश्री प्रिया नायर", grievanceContact: "1800 120 0098 · grievance@mahanbfc.in", options: "भुगतान का विकल्प चुनें", full: "पूरा भुगतान", split: "3 किस्तों की योजना", promise: "भुगतान का वादा", fullDetail: "आज अपनी पूरी बकाया राशि का भुगतान करें।", splitDetail: "राशि को तीन आसान भुगतानों में बाँटें।", promiseDetail: "अपने अनुसार भुगतान की तारीख चुनें।", pay: "UPI से अभी भुगतान करें", payAmount: "सुरक्षित भुगतान", assistance: "सहायता चाहिए? हमारी टीम से बात करें", agency: "Glory Financial Services · अधिकृत संग्रह भागीदार", receipt: "आपका भुगतान सफल हुआ" },
    mr: { tag: "सुरक्षित स्वयं-परतफेड पोर्टल", greeting: "नमस्कार, राजेश", sub: "तुमच्या कर्जाची माहिती, स्पष्ट आणि सुरक्षित.", loan: "कर्ज खाते", due: "एकूण थकबाकी", dueNote: "18 नोव्हेंबर 2026 रोजी", details: "कर्जाचा तपशील", principal: "थकीत मुद्दल", fees: "विलंब शुल्क", lender: "अधिकृत वसुली एजन्सी", grievance: "तक्रार निवारण अधिकारी", grievanceName: "सुश्री प्रिया नायर", grievanceContact: "1800 120 0098 · grievance@mahanbfc.in", options: "परतफेडीचा पर्याय निवडा", full: "पूर्ण परतफेड", split: "३ हप्त्यांची योजना", promise: "परतफेडीचे वचन", fullDetail: "आज संपूर्ण थकबाकी भरा.", splitDetail: "रक्कम तीन सोप्या हप्त्यांमध्ये भरा.", promiseDetail: "तुम्हाला सोयीची तारीख निवडा.", pay: "UPI द्वारे आत्ता भरा", payAmount: "सुरक्षित पेमेंट", assistance: "मदत हवी आहे? आमच्याशी बोला", agency: "Glory Financial Services · अधिकृत वसुली भागीदार", receipt: "तुमचे पेमेंट यशस्वी झाले" },
  }[language];

  const borrowerView = (
    <section className="role-page borrower-role">
      <div className="page-heading role-heading borrower-heading">
        <div><div className="eyebrow">BORROWER EXPERIENCE <span className="eyebrow-dot" /> RESPECTFUL BY DESIGN</div><h1>Self-cure, on your terms</h1><p>Clear choices, transparent charges, and support in your language.</p></div>
        <div className="demo-case-picker"><span>DEMO CASE</span><select value={borrowerCaseId} onChange={(event) => { setBorrowerCaseId(event.target.value); setPaymentDone(false); setReceipt(""); }} aria-label="Choose borrower case">{cases.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id}</option>)}</select></div>
      </div>
      <div className="borrower-stage">
        <div className="phone-shell borrower-phone">
          <div className="phone-notch" />
          <div className="phone-screen borrower-screen">
            <div className="mobile-statusbar"><span>9:41</span><span><Signal size={13} /><Wifi size={13} /><span className="battery"><i /></span></span></div>
            <div className="borrower-brand"><span className="brand-mark brand-mark-small"><RecoverLogo size={20} color="#059669" /></span><strong style={{ color: "#059669", letterSpacing: "1.5px", fontWeight: 700 }}>KITHARA</strong><span className="secure-pill"><LockKeyhole size={11} />Secure</span></div>
            <div className="language-switch" aria-label="Portal language">
              {([["en", "English"], ["hi", "हिंदी"], ["mr", "मराठी"]] as const).map(([code, label]) => <button key={code} className={language === code ? "language-active" : ""} onClick={() => setLanguage(code)}>{label}</button>)}
            </div>
            <div className="borrower-welcome"><span>{copy.tag}</span><h2>{borrowerCase.name === "Rajesh Patil" ? copy.greeting : `Hello, ${borrowerCase.name.split(" ")[0]}`}</h2><p>{copy.sub}</p></div>
            <div className="borrower-due-card">
              <div className="due-topline"><span>{copy.loan}</span><span>{borrowerCase.id}</span></div>
              <span className="due-label">{copy.due}</span><strong className="due-amount">{formatINR(borrowerCase.amount)}</strong><span className="due-note">{copy.dueNote}</span>
              <div className="due-detail-row"><span>{copy.principal}</span><strong>{formatINR(Math.round(borrowerCase.amount * 0.96))}</strong></div>
              <div className="due-detail-row"><span>{copy.fees}</span><strong>{formatINR(borrowerCase.amount - Math.round(borrowerCase.amount * 0.96))}</strong></div>
            </div>
            <div className="agency-card"><div className="agency-symbol"><ShieldCheck size={17} /></div><span><small>{copy.lender}</small><strong>Glory Financial Services</strong><small>Authorised by Maharashtra NBFC</small></span><BadgeCheck size={16} className="text-green" /></div>
            <div className="grievance-card"><div className="grievance-icon"><Headphones size={15} /></div><span><strong>{copy.grievance}</strong><small>{copy.grievanceName} · {copy.grievanceContact}</small></span></div>
            <div className="repayment-heading"><strong>{copy.options}</strong><span>Choose what works for you</span></div>
            <div className="repayment-options">
              {(["full", "split", "promise"] as const).map((mode) => (
                <button key={mode} className={`repayment-option${paymentMode === mode ? " repayment-selected" : ""}`} onClick={() => setPaymentMode(mode)}>
                  <span className="option-radio">{paymentMode === mode && <i />}</span><span className="option-copy"><strong>{mode === "full" ? copy.full : mode === "split" ? copy.split : copy.promise}</strong><small>{mode === "full" ? copy.fullDetail : mode === "split" ? copy.splitDetail : copy.promiseDetail}</small></span>
                  {mode === "split" && <span className="option-extra">3 × {formatINR(Math.ceil(borrowerCase.amount / 3))}</span>}
                </button>
              ))}
            </div>
            {paymentMode === "promise" && <div className="promise-date"><label htmlFor="promise-date">Choose a promise-to-pay date</label><input id="promise-date" type="date" defaultValue="2026-11-27" min="2026-11-19" /></div>}
            {paymentDone ? <div className="payment-receipt"><div className="receipt-check"><Check size={22} /></div><strong>{copy.receipt}</strong><span>{formatINR(paymentMode === "split" ? Math.round(borrowerCase.amount / 3) : borrowerCase.amount)} · UPI · {receipt}</span><button className="link-button" onClick={() => window.print()}><FileCheck2 size={14} /> View / download receipt</button></div> :
              <button className="button borrower-pay-button" onClick={() => setPayOpen(true)}>{copy.pay}<ArrowRight size={16} /></button>}
            <p className="borrower-assistance"><Phone size={13} />{copy.assistance} · 1800 120 0098</p>
            <div className="mobile-agency-footer"><LockKeyhole size={12} />{copy.agency}</div>
          </div>
        </div>
        <div className="borrower-info">
          <div className="panel borrower-info-card"><div className="info-card-icon"><Languages size={18} /></div><h3>Financial clarity in your language</h3><p>Switch instantly between English, Hindi and Marathi. All loan amounts, fees and available options are shown before you decide.</p><div className="language-preview"><span>EN</span><span>हि</span><span>म</span><small>Accessible · clear · respectful</small></div></div>
          <div className="panel borrower-info-card"><div className="info-card-icon info-green"><ShieldCheck size={18} /></div><h3>Your rights come first</h3><ul><li><Check size={14} />No collection calls outside 8 AM – 7 PM</li><li><Check size={14} />Verified, authorised collection agency</li><li><Check size={14} />Named grievance officer and direct contact</li><li><Check size={14} />Choose a repayment plan that works for you</li></ul></div>
          <div className="panel borrower-info-card support-card"><div><Headphones size={17} /><strong>We&apos;re here to help</strong></div><p>Questions about your loan or repayment options?</p><strong className="support-number">1800 120 0098</strong><span>Mon–Sat · 9:00 AM–6:00 PM</span></div>
        </div>
      </div>
    </section>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); chooseView("manager"); }}>
          <span className="brand-mark"><RecoverLogo size={32} color="#059669" /></span>
          <span className="brand-name">KITHARA</span>
          <span className="brand-divider" />
          <span className="brand-team">ENTERPRISE RECOVERY <i /> RBI COMPLIANT</span>
        </a>
        <nav className="view-switcher" aria-label="Choose application view">
          <button className={view === "manager" ? "view-active" : ""} onClick={() => chooseView("manager")}><Activity size={15} /><span>Portfolio console</span></button>
          <button className={view === "restructure" ? "view-active" : ""} onClick={() => chooseView("restructure")}><Scale size={15} /><span>Restructure &amp; OTS Hub</span></button>
          <button className={view === "agent" ? "view-active" : ""} onClick={() => chooseView("agent")}><Smartphone size={15} /><span>Field agent</span></button>
          <button className={view === "borrower" ? "view-active" : ""} onClick={() => chooseView("borrower")}><Globe2 size={15} /><span>Borrower portal</span></button>
        </nav>
        <div className="topbar-right">
          <span className="env-badge"><span /> LIVE PORTFOLIO</span>
          <button className="tour-button" onClick={() => void startTour()} disabled={tourRunning}><Play size={14} fill="currentColor" />{tourRunning ? "Tour in progress" : "30-sec tour"}</button>
          <button className="user-avatar" aria-label="User menu">AK</button>
        </div>
      </header>

      <div className="workspace">
        {view === "manager" ? (
          managerView
        ) : view === "restructure" ? (
          <RestructureHub
            cases={cases}
            onUpdateCase={updateCase}
            onAddAuditEvent={(caseId, label, detail) => addEvent(caseId, label, detail)}
            formatINR={formatINR}
            lastAuditHash={events[events.length - 1]?.hash || "48fc79e2a1b94e09fa88390b12"}
          />
        ) : view === "agent" ? (
          agentView
        ) : (
          borrowerView
        )}
      </div>

      <footer className="app-footer"><span><span className="footer-brand-dot" />RecoverIQ <i /> AI-Powered Ethical Debt Recovery &amp; Restructuring Platform</span><span>Designed for Indian Banks &amp; NBFCs <i /> <a href="#compliance">RBI Fair Practices Code Compliant</a></span></footer>

      {tourMessage && <div className="tour-banner"><div className="tour-play-icon"><Play size={14} fill="currentColor" /></div><div className="tour-content"><strong>GUIDED JUDGE TOUR <span>{tourStep}/5</span></strong><p>{tourMessage}</p></div><div className="tour-progress">{[1, 2, 3, 4, 5].map((step) => <i key={step} className={step <= tourStep ? "tour-dot-on" : ""} />)}</div><button onClick={() => { setTourRunning(false); setTourMessage(""); setTourStep(0); }} aria-label="Stop guided tour"><X size={16} /></button></div>}

      {selected && selectedCase !== "id-card" && <div className="drawer-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedCase(null); }}>
        <aside className="audit-drawer">
          <div className="drawer-header"><div><span className="eyebrow">CASE AUDIT RECORD</span><h2>{selected.name}</h2><p>{selected.id} · {selected.city}, Maharashtra</p></div><button className="icon-button" onClick={() => setSelectedCase(null)} aria-label="Close audit drawer"><X size={19} /></button></div>
          <div className="drawer-case-summary"><Avatar initials={selected.initials} /><div><small>OVERDUE BALANCE</small><strong>{formatINR(selected.amount)}</strong></div><div><small>RISK SCORE</small><strong>{selected.risk}<span>/100</span></strong></div></div>
          <div className="drawer-chain-title"><Fingerprint size={16} /><strong>Immutable event timeline</strong><span>SHA-256</span></div>
          <div className="drawer-timeline">
            {events.filter((event) => event.caseId === selected.id).slice().reverse().map((event) => (
              <div className="drawer-event" key={event.id}><i className={event.locked ? "drawer-node-red" : ""} /><div><strong>{event.label}{event.locked && <LockKeyhole size={12} />}</strong><p>{event.detail}</p><small>{new Date(event.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small><code>hash: {shortHash(event.hash)}<br />prev: {shortHash(event.prevHash)}</code></div></div>
            ))}
            {events.filter((event) => event.caseId === selected.id).length === 0 && <p className="drawer-empty">No events recorded for this case yet.</p>}
          </div>
          <button className="button drawer-verify" onClick={() => void verifyChain()}><ShieldCheck size={15} />Verify chain integrity</button>
          <button className="button button-outline drawer-tamper" onClick={simulateTamper}><Fingerprint size={15} />Simulate tamper attempt</button>
          {chainIntegrity !== null && <div className={`drawer-verify-result${chainIntegrity ? "" : " drawer-verify-error"}`}>{chainIntegrity ? <><CheckCircle2 size={15} /> Integrity verified — SHA-256 links valid.</> : <><ShieldAlert size={15} /> Tampering detected — record integrity failed.</>}</div>}
        </aside>
      </div>}

      {payOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPayOpen(false); }}><div className="payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-title">
        <button className="modal-close" onClick={() => setPayOpen(false)} aria-label="Close payment"><X size={18} /></button>
        <div className="razorpay-mark">razorpay <span>test mode</span></div>
        <div className="payment-lock"><LockKeyhole size={20} /></div>
        <h2 id="payment-title">Complete your UPI payment</h2><p>Secure payment to Maharashtra NBFC</p>
        <div className="payment-total"><span>{copy.payAmount}</span><strong>{formatINR(paymentMode === "split" ? Math.round(borrowerCase.amount / 3) : borrowerCase.amount)}</strong></div>
        <div className="qr-box"><div className="qr-code">{Array.from({ length: 121 }, (_, index) => <i key={index} className={(index * 7 + Math.floor(index / 3)) % 5 < 2 ? "qr-dark" : ""} />)}<span className="qr-center">UPI</span></div><span>Scan with any UPI app</span></div>
        <div className="upi-apps"><span>BHIM</span><span>G Pay</span><span>PhonePe</span><span>paytm</span></div>
        <div className="upi-id"><span>UPI ID</span><strong>mahanbfc.repay@okaxis</strong><button className="link-button" onClick={(event) => { event.currentTarget.textContent = "Copied"; }}>Copy</button></div>
        <button className="button payment-complete" onClick={() => void completePayment()}><CheckCircle2 size={16} />Simulate successful payment</button>
        <small className="payment-disclaimer">Demo only — no real payment will be processed.</small>
      </div></div>}

      {sosOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSosOpen(false); }}><div className="sos-modal" role="dialog" aria-modal="true" aria-labelledby="sos-title"><button className="modal-close" onClick={() => setSosOpen(false)} aria-label="Close SOS"><X size={18} /></button><div className="sos-modal-icon"><Siren size={24} /></div><h2 id="sos-title">Send an emergency alert?</h2><p>Your supervisor and safety desk will be notified with your last verified location.</p><div className="sos-location"><MapPin size={15} />Andheri East, Mumbai · GPS {checkedIn ? "verified" : "available"}</div><div className="sos-actions"><button className="button button-outline" onClick={() => setSosOpen(false)}>Cancel</button><button className="button sos-confirm" onClick={() => { setSosOpen(false); void addEvent("RIQ-2048", "Agent SOS alert sent", "Emergency alert sent to supervisor and safety desk"); }}>Send SOS alert</button></div></div></div>}

      <div className="mobile-nav">
        <button onClick={() => chooseView("manager")} className={view === "manager" ? "mobile-nav-active" : ""}><Activity size={17} />Portfolio</button>
        <button onClick={() => chooseView("restructure")} className={view === "restructure" ? "mobile-nav-active" : ""}><Scale size={17} />Restructure</button>
        <button onClick={() => chooseView("agent")} className={view === "agent" ? "mobile-nav-active" : ""}><Smartphone size={17} />Agent</button>
        <button onClick={() => chooseView("borrower")} className={view === "borrower" ? "mobile-nav-active" : ""}><Globe2 size={17} />Borrower</button>
      </div>
    </main>
  );
}
