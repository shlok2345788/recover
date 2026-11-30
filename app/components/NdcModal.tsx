"use client";

import React, { useRef } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Printer,
  X,
  ExternalLink,
  LockKeyhole,
  Building2,
  BadgeCheck,
} from "lucide-react";
import { BorrowerCase } from "@/lib/data";

interface NdcModalProps {
  borrower: BorrowerCase;
  settlementAmount: number;
  waivedAmount: number;
  onClose: () => void;
  formatINR: (amount: number) => string;
  auditHash: string;
}

export function NdcModal({
  borrower,
  settlementAmount,
  waivedAmount,
  onClose,
  formatINR,
  auditHash,
}: NdcModalProps) {
  const certDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const certNumber = `NDC/MH-NBFC/2026/${borrower.id.replace("RIQ-", "")}94`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="ndc-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ndc-dialog" role="dialog" aria-modal="true" aria-labelledby="ndc-title">
        {/* Certificate Frame */}
        <div className="ndc-cert-frame">
          <div className="ndc-cert-header">
            <div className="ndc-bank-logo">
              <Building2 size={20} className="text-blue" />
              <span>Maharashtra NBFC Microfinance Ltd.</span>
            </div>
            <div className="ndc-bank-sub">
              Registered with Reserve Bank of India (RBI) · Registration No. B-13.01948 · Fair Practices Code Compliant
            </div>
            <h2 className="ndc-cert-title" id="ndc-title">
              Official No-Dues &amp; Clearance Certificate
            </h2>
            <div className="ndc-ref-bar">
              <span>CERTIFICATE REF: {certNumber}</span>
              <span>ISSUED DATE: {certDate}</span>
            </div>
          </div>

          <p className="ndc-prose">
            This is to certify that the borrower named below has completely settled and discharged all financial obligations, principal, and approved terms in respect of the loan account detailed herein. Under the guidelines of the <strong>Reserve Bank of India (RBI) Fair Practices Code</strong>, the said loan account has been rendered <strong>NIL BALANCE</strong> and permanently closed.
          </p>

          <table className="ndc-table">
            <tbody>
              <tr>
                <td className="ndc-table-label">Borrower Full Name</td>
                <td className="ndc-table-val">{borrower.name}</td>
              </tr>
              <tr>
                <td className="ndc-table-label">Loan Account Identifier</td>
                <td className="ndc-table-val">{borrower.id}</td>
              </tr>
              <tr>
                <td className="ndc-table-label">Loan Facility / Asset Class</td>
                <td className="ndc-table-val">{borrower.loanType}</td>
              </tr>
              <tr>
                <td className="ndc-table-label">Masked Permanent Account No. (PAN)</td>
                <td className="ndc-table-val">XXXXXX{borrower.cibilScore}L</td>
              </tr>
              <tr>
                <td className="ndc-table-label">Original Recorded Overdue</td>
                <td className="ndc-table-val">{formatINR(borrower.amount)}</td>
              </tr>
              <tr>
                <td className="ndc-table-label">Approved Restructured Concession / Haircut</td>
                <td className="ndc-table-val" style={{ color: "#059669" }}>
                  - {formatINR(waivedAmount)} (Penal interest waiver)
                </td>
              </tr>
              <tr>
                <td className="ndc-table-label">Final Amicable Cleared Amount</td>
                <td className="ndc-table-val" style={{ color: "#1e3a8a", fontWeight: "700" }}>
                  {formatINR(settlementAmount)} (Full &amp; Final Receipt Generated)
                </td>
              </tr>
              <tr>
                <td className="ndc-table-label">Account Clearance Status</td>
                <td className="ndc-table-val">
                  <span style={{ color: "#065f46", fontWeight: "700" }}>CLOSED — ZERO OUTSTANDING (NIL DUES)</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="ndc-cleared-banner">
            <strong>
              <ShieldCheck size={18} /> Credit Bureau Notification Queued
            </strong>
            <span>
              Updated as &ldquo;Settled / Closed Amicably&rdquo; with TransUnion CIBIL, Experian &amp; CRIF High Mark within 7 working days.
            </span>
          </div>

          <div className="ndc-sign-section">
            <div className="ndc-seal-box">
              <div className="ndc-seal-stamp">
                MAHA NBFC
                <br />
                DIGITAL
                <br />
                SEAL
              </div>
              <div className="ndc-seal-details">
                <div>AUTHENTICATION: SHA-256</div>
                <div>HASH: {auditHash ? `${auditHash.slice(0, 16)}…` : "48fc79e2a1b94e09…"}</div>
                <div>VERIFIED BY: RECOVERIQ ENTERPRISE CORE</div>
              </div>
            </div>

            <div className="ndc-signatory">
              <BadgeCheck size={18} style={{ color: "#059669", marginBottom: 3 }} />
              <div>For <strong>Maharashtra NBFC Microfinance Ltd.</strong></div>
              <strong>Authorised Signatory / Nodal Grievance Officer</strong>
              <small style={{ color: "#64748b", fontSize: "8.5px" }}>Grievance Redressal Cell · Mumbai Head Office</small>
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div className="ndc-dialog-actions">
          <button className="button button-outline" onClick={handlePrint}>
            <Printer size={15} /> Print / Save as PDF
          </button>
          <button className="button button-primary" onClick={onClose}>
            Close Certificate
          </button>
        </div>
      </div>
    </div>
  );
}
