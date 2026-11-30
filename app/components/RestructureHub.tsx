"use client";

import React, { useState, useMemo } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Filter,
  IndianRupee,
  Layers,
  LockKeyhole,
  Percent,
  RefreshCw,
  Scale,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserCheck,
  Building2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { BorrowerCase, QuadrantType } from "@/lib/data";
import { NdcModal } from "./NdcModal";

interface RestructureHubProps {
  cases: BorrowerCase[];
  onUpdateCase: (id: string, partial: Partial<BorrowerCase>) => void;
  onAddAuditEvent: (caseId: string, label: string, detail: string) => Promise<void>;
  formatINR: (amount: number) => string;
  lastAuditHash: string;
}

export function RestructureHub({
  cases,
  onUpdateCase,
  onAddAuditEvent,
  formatINR,
  lastAuditHash,
}: RestructureHubProps) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("RIQ-2052"); // Default to Sunita Deshmukh (Medical Hardship)
  const [quadrantFilter, setQuadrantFilter] = useState<QuadrantType | "all">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Simulator controls
  const [settlementMode, setSettlementMode] = useState<"restructure" | "ots">("restructure");
  const [haircutPercent, setHaircutPercent] = useState<number>(20);
  const [tenorMonths, setTenorMonths] = useState<number>(6);
  const [moratoriumDays, setMoratoriumDays] = useState<number>(15);
  const [offerSent, setOfferSent] = useState<boolean>(false);
  const [offerSentCaseId, setOfferSentCaseId] = useState<string | null>(null);

  // NDC modal state
  const [ndcModalOpen, setNdcModalOpen] = useState<boolean>(false);

  // Find active borrower
  const selectedBorrower = useMemo(() => {
    return cases.find((c) => c.id === selectedCaseId) ?? cases[0];
  }, [cases, selectedCaseId]);

  // Handle case selection
  const handleSelectCase = (caseItem: BorrowerCase) => {
    setSelectedCaseId(caseItem.id);
    setHaircutPercent(Math.min(20, caseItem.maxHaircutAllowed));
    setTenorMonths(caseItem.suggestedTenorMonths || 6);
    setOfferSent(offerSentCaseId === caseItem.id);
  };

  // Filtered cases for the list
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const matchesQuadrant =
        quadrantFilter === "all" ? true : c.quadrant === quadrantFilter;
      const matchesSearch =
        searchQuery === ""
          ? true
          : c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.loanType.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.city.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesQuadrant && matchesSearch;
    });
  }, [cases, quadrantFilter, searchQuery]);

  // Quadrant counts
  const quadrantCounts = useMemo(() => {
    const counts: Record<QuadrantType, number> = {
      self_cure: 0,
      hardship_restructure: 0,
      strategic_legal: 0,
      lok_adalat_ots: 0,
    };
    cases.forEach((c) => {
      if (counts[c.quadrant] !== undefined) {
        counts[c.quadrant]++;
      }
    });
    return counts;
  }, [cases]);

  // Real-time settlement mathematics
  const calc = useMemo(() => {
    if (!selectedBorrower) {
      return {
        totalDue: 0,
        penalInterest: 0,
        waivedPenal: 0,
        netPayable: 0,
        monthlyEmi: 0,
        disposableIncome: 0,
        affordabilityRatio: 0,
        affordabilityTone: "safe" as "safe" | "warning" | "danger",
      };
    }

    const totalDue = selectedBorrower.amount;
    const penal = selectedBorrower.penalInterest;
    // Haircut applies to penal interest only (100% of principal remains protected)
    const waivedPenal = Math.round((penal * haircutPercent) / 100);
    const netPayable = Math.max(1, totalDue - waivedPenal);

    const monthlyEmi =
      settlementMode === "ots"
        ? netPayable
        : Math.round(netPayable / Math.max(1, tenorMonths));

    const disposable = selectedBorrower.disposableIncome || 5000;
    const affordabilityRatio = Math.round((monthlyEmi / disposable) * 100);

    const affordabilityTone =
      affordabilityRatio <= 50
        ? "safe"
        : affordabilityRatio <= 85
        ? "warning"
        : "danger";

    return {
      totalDue,
      penalInterest: penal,
      waivedPenal,
      netPayable,
      monthlyEmi,
      disposableIncome: disposable,
      affordabilityRatio,
      affordabilityTone,
    };
  }, [selectedBorrower, haircutPercent, settlementMode, tenorMonths]);

  // Action: Dispatch formal restructuring offer
  const handleDispatchOffer = async () => {
    if (!selectedBorrower) return;
    setOfferSent(true);
    setOfferSentCaseId(selectedBorrower.id);

    const detailText =
      settlementMode === "restructure"
        ? `Restructured plan issued: ${formatINR(calc.netPayable)} over ${tenorMonths} months (${formatINR(calc.monthlyEmi)}/mo) with ₹${calc.waivedPenal} penal waiver & ${moratoriumDays}-day cooling off period.`
        : `One-Time Settlement (OTS) offer issued: ${formatINR(calc.netPayable)} lump sum with ₹${calc.waivedPenal} penal waiver.`;

    onUpdateCase(selectedBorrower.id, {
      status: settlementMode === "restructure" ? "Restructured" : "Settled (OTS)",
    });

    await onAddAuditEvent(
      selectedBorrower.id,
      settlementMode === "restructure"
        ? "Restructuring agreement issued"
        : "OTS proposal dispatched",
      detailText
    );
  };

  // Action: Open NDC modal
  const handleOpenNdc = () => {
    setNdcModalOpen(true);
  };

  return (
    <section className="role-page">
      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            BEHAVIORAL AI &amp; RESTRUCTURING CONSOLE <span className="eyebrow-dot" />{" "}
            RBI FAIR PRACTICES ALIGNED
          </div>
          <h1>Willingness vs. Ability Intelligence Hub</h1>
          <p>
            AI-driven segmentation, Account Aggregator cashflow underwriting, and compassionate restructuring for sustainable recoveries.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="button button-outline"
            onClick={() => {
              setQuadrantFilter("all");
              setSearchQuery("");
            }}
          >
            <RefreshCw size={14} /> Reset Filter
          </button>
        </div>
      </div>

      {/* Top Metric Cards: 4-Column Clean Grid */}
      <div className="restructure-metrics">
        <div className="metric-card">
          <div className="metric-icon metric-icon-blue">
            <Layers size={17} />
          </div>
          <div className="metric-label">Restructuring Pool</div>
          <div className="metric-value">₹3.16 Lakhs</div>
          <div className="metric-note">
            <span className="dot dot-blue" />
            Across 4 eligible distress accounts
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon-green">
            <Percent size={17} />
          </div>
          <div className="metric-label">Avg. Haircut Policy</div>
          <div className="metric-value">21.5%</div>
          <div className="metric-note">
            <span className="dot dot-green" />
            Penal interest only · 100% Principal protected
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon-navy">
            <ShieldCheck size={17} />
          </div>
          <div className="metric-label">Account Aggregator Matched</div>
          <div className="metric-value">85.7%</div>
          <div className="metric-note">
            <span className="dot dot-navy" />
            Real-time verified bank cashflow statements
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon-green">
            <Scale size={17} />
          </div>
          <div className="metric-label">Amicable Resolution Index</div>
          <div className="metric-value">92.4%</div>
          <div className="metric-note">
            <span className="dot dot-green" />
            Zero harassment complaints · RBI FPC compliant
          </div>
        </div>
      </div>

      {/* Main Grid: Left Matrix & Queue, Right Simulator */}
      <div className="restructure-grid">
        {/* Left Column: 2x2 Matrix & Borrower List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* 2x2 Willingness vs Ability Matrix Panel */}
          <div className="panel">
            <div className="matrix-header-row">
              <div>
                <h2 style={{ fontSize: "15.5px", margin: "0 0 4px", fontWeight: "700" }}>
                  Behavioral Decision Matrix (2×2)
                </h2>
                <p style={{ margin: "0", fontSize: "12px", color: "var(--muted)" }}>
                  Cross-analyzing behavioral willingness signals against Account Aggregator disposable cashflows.
                </p>
              </div>
              <div className="matrix-legend-row">
                <span className="matrix-legend-item">
                  <span className="matrix-legend-dot" style={{ background: "#10b981" }} />
                  Self-Cure
                </span>
                <span className="matrix-legend-item">
                  <span className="matrix-legend-dot" style={{ background: "#2563eb" }} />
                  Restructure
                </span>
                <span className="matrix-legend-item">
                  <span className="matrix-legend-dot" style={{ background: "#f59e0b" }} />
                  Legal / Notice
                </span>
                <span className="matrix-legend-item">
                  <span className="matrix-legend-dot" style={{ background: "#6366f1" }} />
                  Lok Adalat / OTS
                </span>
              </div>
            </div>

            <div className="matrix-wrapper">
              <div className="axis-indicator-y">
                ▲ High Willingness to Repay (Cooperative / Responsive)
              </div>

              {/* 2x2 Grid */}
              <div className="matrix-grid-2x2">
                {/* Quadrant 2: Low Ability, High Willingness */}
                <div
                  className={`quadrant-card quadrant-q2 ${
                    quadrantFilter === "hardship_restructure" ? "quadrant-active" : ""
                  }`}
                  onClick={() =>
                    setQuadrantFilter(
                      quadrantFilter === "hardship_restructure" ? "all" : "hardship_restructure"
                    )
                  }
                >
                  <div>
                    <div className="quadrant-top">
                      <div>
                        <h4 className="quadrant-title">
                          <span style={{ color: "#2563eb" }}>Q2:</span> Empathetic Restructure
                        </h4>
                        <p className="quadrant-subtitle">
                          Low Ability · High Willingness (Income Shock / Medical)
                        </p>
                      </div>
                      <span className="quadrant-badge-count" style={{ background: "#dbeafe", color: "#1e40af" }}>
                        {quadrantCounts.hardship_restructure}
                      </span>
                    </div>
                    <div className="quadrant-strategy">
                      <strong>Policy:</strong> Tenor extension, penal fee waiver, 30-day cooling off. No field visits.
                    </div>
                  </div>
                </div>

                {/* Quadrant 1: High Ability, High Willingness */}
                <div
                  className={`quadrant-card quadrant-q1 ${
                    quadrantFilter === "self_cure" ? "quadrant-active" : ""
                  }`}
                  onClick={() =>
                    setQuadrantFilter(
                      quadrantFilter === "self_cure" ? "all" : "self_cure"
                    )
                  }
                >
                  <div>
                    <div className="quadrant-top">
                      <div>
                        <h4 className="quadrant-title">
                          <span style={{ color: "#10b981" }}>Q1:</span> Frictionless Self-Cure
                        </h4>
                        <p className="quadrant-subtitle">
                          High Ability · High Willingness (Simple forgetfulness)
                        </p>
                      </div>
                      <span className="quadrant-badge-count" style={{ background: "#d1fae5", color: "#065f46" }}>
                        {quadrantCounts.self_cure}
                      </span>
                    </div>
                    <div className="quadrant-strategy">
                      <strong>Policy:</strong> Automated WhatsApp UPI PayLinks, soft gentle reminders. Zero agent calls.
                    </div>
                  </div>
                </div>

                {/* Quadrant 4: Low Ability, Low Willingness */}
                <div
                  className={`quadrant-card quadrant-q4 ${
                    quadrantFilter === "lok_adalat_ots" ? "quadrant-active" : ""
                  }`}
                  onClick={() =>
                    setQuadrantFilter(
                      quadrantFilter === "lok_adalat_ots" ? "all" : "lok_adalat_ots"
                    )
                  }
                >
                  <div>
                    <div className="quadrant-top">
                      <div>
                        <h4 className="quadrant-title">
                          <span style={{ color: "#6366f1" }}>Q4:</span> Lok Adalat &amp; OTS
                        </h4>
                        <p className="quadrant-subtitle">
                          Low Ability · Low Willingness (Chronic distress / Stalled)
                        </p>
                      </div>
                      <span className="quadrant-badge-count" style={{ background: "#e0e7ff", color: "#3730a3" }}>
                        {quadrantCounts.lok_adalat_ots}
                      </span>
                    </div>
                    <div className="quadrant-strategy">
                      <strong>Policy:</strong> Pre-litigation Lok Adalat mediation, pre-approved haircut settlement.
                    </div>
                  </div>
                </div>

                {/* Quadrant 3: High Ability, Low Willingness */}
                <div
                  className={`quadrant-card quadrant-q3 ${
                    quadrantFilter === "strategic_legal" ? "quadrant-active" : ""
                  }`}
                  onClick={() =>
                    setQuadrantFilter(
                      quadrantFilter === "strategic_legal" ? "all" : "strategic_legal"
                    )
                  }
                >
                  <div>
                    <div className="quadrant-top">
                      <div>
                        <h4 className="quadrant-title">
                          <span style={{ color: "#f59e0b" }}>Q3:</span> Strategic Defaulter Track
                        </h4>
                        <p className="quadrant-subtitle">
                          High Ability · Low Willingness (Capable but evading)
                        </p>
                      </div>
                      <span className="quadrant-badge-count" style={{ background: "#fef3c7", color: "#92400e" }}>
                        {quadrantCounts.strategic_legal}
                      </span>
                    </div>
                    <div className="quadrant-strategy">
                      <strong>Policy:</strong> Legal notice (Sec 138 / NACH), verified DRA in-person visit with body-cam.
                    </div>
                  </div>
                </div>
              </div>

              <div className="axis-indicator-x">
                <span>◀ Low Ability to Pay</span>
                <span>▼ Low Willingness (Evasive / Unresponsive)</span>
                <span>High Ability to Pay (Surplus Cashflow) ▶</span>
              </div>
            </div>
          </div>

          {/* Filtered Borrower Queue Panel */}
          <div className="panel">
            <div className="borrower-queue-header">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <strong style={{ fontSize: "14px" }}>Borrower Accounts</strong>
                <span className="mini-chip">
                  {filteredCases.length} of {cases.length}
                </span>
                {quadrantFilter !== "all" && (
                  <span className="queue-filter-tag">
                    <Filter size={12} /> Filter: {quadrantFilter.replace("_", " ").toUpperCase()}
                  </span>
                )}
              </div>
              <div style={{ position: "relative", width: "220px" }}>
                <Search
                  size={14}
                  style={{ position: "absolute", left: 10, top: 9, color: "#94a3b8" }}
                />
                <input
                  type="text"
                  placeholder="Search name, loan, city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    height: "32px",
                    paddingLeft: "30px",
                    paddingRight: "10px",
                    fontSize: "12px",
                    border: "1px solid var(--line)",
                    borderRadius: "6px",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <div className="borrower-card-list">
              {filteredCases.map((item) => {
                const isSelected = item.id === selectedCaseId;
                const isOffered = offerSentCaseId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`borrower-card-item ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelectCase(item)}
                  >
                    <span className="avatar avatar-small">{item.initials}</span>

                    <div className="borrower-card-info">
                      <div className="borrower-card-name-row">
                        <strong>{item.name}</strong>
                        <span style={{ fontSize: "11.5px", color: "var(--muted)", fontFamily: "var(--mono)" }}>
                          {item.id}
                        </span>
                        {item.flag && (
                          <span
                            className="mini-chip"
                            style={{
                              background: item.flag.includes("Medical") ? "#fef3c7" : "#fee2e2",
                              color: item.flag.includes("Medical") ? "#92400e" : "#991b1b",
                            }}
                          >
                            {item.flag}
                          </span>
                        )}
                        {isOffered && (
                          <span
                            className="mini-chip"
                            style={{ background: "#ecfdf5", color: "#065f46", fontWeight: "700" }}
                          >
                            ✓ Plan Offered
                          </span>
                        )}
                      </div>

                      <div className="borrower-meta-chips">
                        <span className="mini-chip">{item.loanType}</span>
                        <span className="mini-chip">{item.city}</span>
                        <span className="mini-chip">DPD: {item.dpd}d</span>
                        <span className="mini-chip">CIBIL: {item.cibilScore}</span>
                        {item.aaConsent && (
                          <span className="mini-chip mini-chip-aa">
                            <ShieldCheck size={10} /> AA Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="borrower-score-bars">
                      <strong style={{ fontSize: "14px", fontFamily: "var(--mono)", color: "var(--navy)" }}>
                        {formatINR(item.amount)}
                      </strong>
                      <div className="score-pill-row">
                        <span>Willingness:</span>
                        <strong>{item.willingnessScore}%</strong>
                      </div>
                      <div className="score-pill-row">
                        <span>Ability:</span>
                        <strong>{item.abilityScore}%</strong>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredCases.length === 0 && (
                <div style={{ textAlign: "center", padding: "24px", color: "var(--muted)", fontSize: "11px" }}>
                  No accounts match the selected filter. Try clearing the search or choosing another quadrant.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Restructuring & Settlement (OTS) Simulator */}
        <div className="panel simulator-container">
          {/* Header */}
          <div className="simulator-header">
            <div className="simulator-borrower-details">
              <h3>
                <Sliders size={16} className="text-blue" />
                <span>Restructuring &amp; Settlement Simulator</span>
              </h3>
              <p>
                Target: <strong>{selectedBorrower.name}</strong> ({selectedBorrower.id}) · {selectedBorrower.employmentStatus}
              </p>
            </div>
            <span
              className={`badge badge-${
                selectedBorrower.quadrant === "hardship_restructure"
                  ? "blue"
                  : selectedBorrower.quadrant === "self_cure"
                  ? "green"
                  : selectedBorrower.quadrant === "strategic_legal"
                  ? "amber"
                  : "neutral"
              }`}
            >
              {selectedBorrower.quadrant.replace("_", " ").toUpperCase()}
            </span>
          </div>

          <div className="simulator-body">
            {/* Account Aggregator Insight Card */}
            <div className="aa-insight-box">
              <div className="aa-insight-header">
                <span className="aa-tag">
                  <ShieldCheck size={14} /> RBI Account Aggregator Cashflow Statement
                </span>
                <span style={{ fontSize: "11px", color: "#047857", fontWeight: "600" }}>
                  Consent ID: AA-MH-{selectedBorrower.id.slice(-4)}-99
                </span>
              </div>
              <div className="aa-metrics-grid">
                <div className="aa-metric-col">
                  <small>Verified Monthly Inflow</small>
                  <strong>{formatINR(selectedBorrower.monthlyIncome)}</strong>
                </div>
                <div className="aa-metric-col">
                  <small>Verified Living Expenses</small>
                  <strong>
                    {formatINR(selectedBorrower.monthlyIncome - selectedBorrower.disposableIncome)}
                  </strong>
                </div>
                <div className="aa-metric-col">
                  <small>Free Disposable Cashflow</small>
                  <strong style={{ color: "#059669" }}>
                    {formatINR(selectedBorrower.disposableIncome)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Interactive Simulation Controls */}
            <div className="sim-controls-card">
              {/* Mode Selector */}
              <div className="control-field">
                <div className="control-label-row">
                  <span>SETTLEMENT STRUCTURE</span>
                  <span>{settlementMode === "restructure" ? "Staged EMI Relief" : "Lump Sum Settlement"}</span>
                </div>
                <div className="pill-group">
                  <button
                    className={`pill-option ${settlementMode === "restructure" ? "active" : ""}`}
                    onClick={() => setSettlementMode("restructure")}
                  >
                    Restructured Installments (EMI)
                  </button>
                  <button
                    className={`pill-option ${settlementMode === "ots" ? "active" : ""}`}
                    onClick={() => setSettlementMode("ots")}
                  >
                    One-Time Settlement (OTS Lump Sum)
                  </button>
                </div>
              </div>

              {/* Haircut Concession Slider */}
              <div className="control-field">
                <div className="control-label-row">
                  <span>PENAL CONCESSION / HAIRCUT (POLICY MAX: {selectedBorrower.maxHaircutAllowed}%)</span>
                  <strong>{haircutPercent}% waiver ({formatINR(calc.waivedPenal)})</strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max={selectedBorrower.maxHaircutAllowed}
                  step="5"
                  value={haircutPercent}
                  onChange={(e) => setHaircutPercent(Number(e.target.value))}
                  className="slider-input"
                />
                <span style={{ fontSize: "11.5px", color: "var(--muted)", lineHeight: 1.4 }}>
                  *Waiver applies strictly to penal interest and late fees. Principal balance ({formatINR(selectedBorrower.principalOutstanding)}) remains 100% protected.
                </span>
              </div>

              {/* Tenor Selection (if EMI mode) */}
              {settlementMode === "restructure" && (
                <div className="control-field">
                  <div className="control-label-row">
                    <span>RESTRUCTURED TENOR</span>
                    <strong>{tenorMonths} Monthly Installments</strong>
                  </div>
                  <div className="pill-group">
                    {[3, 6, 9, 12].map((m) => (
                      <button
                        key={m}
                        className={`pill-option ${tenorMonths === m ? "active" : ""}`}
                        onClick={() => setTenorMonths(m)}
                      >
                        {m} Months
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Moratorium / Cooling Off Period */}
              <div className="control-field">
                <div className="control-label-row">
                  <span>MORATORIUM / COOLING-OFF PERIOD</span>
                  <strong>{moratoriumDays === 0 ? "Immediate Start" : `${moratoriumDays} Days Relief`}</strong>
                </div>
                <div className="pill-group">
                  {[0, 15, 30].map((d) => (
                    <button
                      key={d}
                      className={`pill-option ${moratoriumDays === d ? "active" : ""}`}
                      onClick={() => setMoratoriumDays(d)}
                    >
                      {d === 0 ? "No Pause" : `${d} Days Freeze`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Real-Time Calculated Terms Card */}
            <div className="sim-results-card">
              <div className="results-heading">
                <Sparkles size={14} /> Real-Time Restructuring Terms
              </div>

              <div className="calc-row">
                <span>Original Recorded Overdue:</span>
                <strong>{formatINR(calc.totalDue)}</strong>
              </div>

              <div className="calc-row calc-row-discount">
                <span>Approved Penal Waiver ({haircutPercent}%):</span>
                <strong>- {formatINR(calc.waivedPenal)}</strong>
              </div>

              <div className="calc-row">
                <span>Net Restructured Balance:</span>
                <strong>{formatINR(calc.netPayable)}</strong>
              </div>

              {settlementMode === "restructure" && (
                <div className="calc-row calc-row-total">
                  <span>Proposed Monthly EMI ({tenorMonths} mos):</span>
                  <strong>{formatINR(calc.monthlyEmi)} / mo</strong>
                </div>
              )}

              {settlementMode === "ots" && (
                <div className="calc-row calc-row-total">
                  <span>Full &amp; Final OTS Amount:</span>
                  <strong>{formatINR(calc.netPayable)}</strong>
                </div>
              )}

              {/* Affordability Gauge */}
              <div className="affordability-gauge">
                <div className="gauge-top">
                  <span>
                    Affordability Ratio: <strong>{calc.affordabilityRatio}% of Disposable Income</strong>
                  </span>
                  <span
                    style={{
                      fontWeight: "700",
                      color:
                        calc.affordabilityTone === "safe"
                          ? "#059669"
                          : calc.affordabilityTone === "warning"
                          ? "#d97706"
                          : "#dc2626",
                    }}
                  >
                    {calc.affordabilityTone === "safe"
                      ? "Highly Sustainable"
                      : calc.affordabilityTone === "warning"
                      ? "Moderate Strain"
                      : "High Risk"}
                  </span>
                </div>
                <div className="gauge-track">
                  <div
                    className={`gauge-fill gauge-${calc.affordabilityTone}`}
                    style={{ width: `${Math.min(100, calc.affordabilityRatio)}%` }}
                  />
                </div>
                <span style={{ fontSize: "11.5px", color: "var(--muted)", marginTop: "2px", lineHeight: 1.4 }}>
                  Borrower has {formatINR(calc.disposableIncome)} verified free cashflow. New EMI is {formatINR(calc.monthlyEmi)}.
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="simulator-actions">
            <button
              className="button button-primary"
              onClick={handleDispatchOffer}
              disabled={offerSent && offerSentCaseId === selectedBorrower.id}
            >
              {offerSent && offerSentCaseId === selectedBorrower.id ? (
                <>
                  <Check size={14} /> Restructuring Offer Dispatched
                </>
              ) : (
                <>
                  <Send size={14} /> Dispatch Formal Offer via WhatsApp
                </>
              )}
            </button>

            <button className="button button-outline" onClick={handleOpenNdc}>
              <FileCheck2 size={14} /> Generate Official No-Dues Certificate (NDC)
            </button>
          </div>
        </div>
      </div>

      {/* Official No-Dues Certificate Modal */}
      {ndcModalOpen && (
        <NdcModal
          borrower={selectedBorrower}
          settlementAmount={calc.netPayable}
          waivedAmount={calc.waivedPenal}
          onClose={() => setNdcModalOpen(false)}
          formatINR={formatINR}
          auditHash={lastAuditHash}
        />
      )}
    </section>
  );
}
