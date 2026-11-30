# Relief Finance / RecoverIQ Demo User Guide

## What this app demonstrates

Relief Finance is a front-end demonstration of an ethical debt recovery and restructuring workflow for an Indian lender. It uses a small set of sample Maharashtra borrower accounts to show how portfolio teams, restructuring staff, field agents, and borrowers could use one connected interface.

The app has four views. Switch between them using the top navigation on desktop or the bottom navigation on smaller screens:

1. **Portfolio console** — monitor cases, field operations, conduct controls, and audit events.
2. **Restructure & OTS Hub** — segment cases by willingness and ability to repay, simulate terms, and issue a sample offer.
3. **Field agent** — demonstrate a compliant visit, agent identification, voice-note processing, and safety actions.
4. **Borrower portal** — review a sample account, choose a repayment option, and walk through a simulated payment.

The **30-sec tour** button runs a guided demonstration across the portfolio, guardrails, field-agent, borrower, and audit experiences.

## Feature inventory

### Portfolio console

- Portfolio summary cards for total risk, digital self-cure, geo-verified visits, and conduct score.
- Case triage table showing borrower, overdue balance, days past due, risk score, recommended channel, and status.
- Explainable risk breakdown for a selected case, including days past due, payment history, balance threshold, and broken promises.
- Suggested portfolio questions for high-risk accounts, GPS flags, hardship cases, and compliance blocks. Selecting a question displays a sample insight and filters the case list.
- Field-operations map illustration with city clusters, a route-optimization toggle, and a simulated impossible-travel/GPS flag.
- Conduct guardrail panel showing contact hours, agent certification, visit notice, and contact-attempt checks. The policy test demonstrates a blocked after-hours call.
- Audit-chain inspector showing recent events, SHA-256-linked records, integrity verification, and a simulated tamper attempt.
- Case audit drawer with the selected borrower's event timeline, timestamps, hashes, and verification controls.
- Refresh action to clear the current insight and case filter.

### Restructure & OTS Hub

- Behavioral decision matrix with four selectable segments:
  - **Q1 — Frictionless Self-Cure:** high ability and willingness.
  - **Q2 — Empathetic Restructure:** low ability and high willingness.
  - **Q3 — Strategic Defaulter Track:** high ability and low willingness.
  - **Q4 — Lok Adalat & OTS:** low ability and willingness.
- Borrower queue searchable by name, account ID, loan type, or city; selecting a matrix quadrant filters the queue.
- Borrower profile cards with loan, location, days past due, CIBIL score, willingness, ability, hardship flag, and sample Account Aggregator consent status.
- Sample cash-flow summary showing monthly income, estimated living expenses, and disposable income.
- Interactive offer simulator with installment restructuring or one-time settlement (OTS), penal-interest haircut, tenor, and cooling-off period.
- Live calculation of waiver, net payable, proposed installment/OTS amount, and affordability ratio against disposable income. The sample policy protects principal; the haircut is applied to penal interest only.
- Dispatch action that updates the selected case status in the demo and records an audit event.
- No-Dues Certificate (NDC) preview with borrower, settlement, waiver, reference, and audit-hash details; it can be printed or saved through the browser's print dialog.

### Field agent

- Sample assigned visit with account details, location, overdue balance, days past due, and notice confirmation.
- Agent shift and IIBF DRA certification display.
- Geo-verified check-in interaction that updates the demo case and adds an audit event.
- Expandable sample recovery-agent identification card.
- Voice-to-case sample showing a Hindi/Marathi transcript, extracted payment promise, date, sentiment, and confidence.
- Online/offline presentation toggle and pending-action indicator.
- SOS confirmation flow that records a sample audit event.
- Safety and conduct reminders, including approved contact hours and borrower dignity.

### Borrower portal

- Select a sample borrower account from the demo-case picker.
- Switch portal copy between English, Hindi, and Marathi.
- Review the sample overdue amount and its principal/late-charge breakdown, authorised agency, grievance contact, and support information.
- Choose full payment, a three-part hardship plan, or a promise-to-pay date.
- Open a test-mode UPI payment screen with a sample QR code and UPI ID.
- Simulate a successful payment and view or print a sample receipt.
- Borrower-rights and support panels covering contact hours, authorised collection, grievance support, and repayment choices.

## Typical end-to-end user flow

1. **Start in Portfolio console.** Review the portfolio metrics and scan the triage queue for high-risk, overdue, hardship, or flagged cases.
2. **Understand the case.** Select a borrower to inspect the risk-score factors and open the audit drawer to see the case's recorded events.
3. **Choose a recovery path.** Use the recommended channel or open **Restructure & OTS Hub** to filter by the willingness/ability matrix and search for the borrower.
4. **Model a sustainable plan.** Review the sample cash-flow figures, choose restructuring or OTS, and adjust the penal-interest waiver, tenor, and cooling-off period. Check the affordability indicator before dispatching the sample offer.
5. **Complete a field workflow if needed.** In **Field agent**, review the assignment and notice, show the sample agent ID, perform the simulated geo-check-in, and process the sample voice note. Use SOS only to demonstrate its confirmation flow.
6. **Let the borrower review options.** In **Borrower portal**, select the account and language, review the balance and support contacts, choose a repayment option, and proceed to the test-mode payment screen.
7. **Verify the record.** Return to **Portfolio console**, inspect the updated demo status and audit timeline, and run chain verification. The tamper control demonstrates how an altered record is detected.

## Demo behavior and limitations

- This repository contains a client-side prototype with hard-coded sample cases. The app does not connect to a lender system or provide authenticated user accounts.
- Portfolio insights, risk scores, cash-flow details, route/map information, agent records, notices, and contact details are demonstration data, not live feeds or verified financial/legal information.
- Payment is explicitly simulated in test mode; no funds are transferred. Completing the simulation changes the selected case to `Paid` in the local demo state and creates a sample receipt.
- Offer dispatch, certificate generation, check-in, SOS, policy blocks, GPS flags, voice transcription, and chain-tampering controls demonstrate UI behavior. They do not send real messages, call external services, create a legally valid agreement/certificate, contact emergency services, or verify a real location/audio recording.
- The online/offline and sync indicators are illustrative; this demo does not implement a production offline-sync queue.
- Borrower cases and audit events are saved to the browser's local storage on that device. Other UI state is temporary and may reset when the page is reloaded. Clearing browser storage resets the saved demo cases and events to their initial state.
- The screen's compliance labels describe the intended demonstration workflow and are not a certification or legal-compliance guarantee.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js (normally `http://localhost:3000`). To create a production build locally, run:

```bash
npm run build
```
