export type AuditEvent = {
  id: string;
  caseId: string;
  label: string;
  detail: string;
  timestamp: string;
  hash: string;
  prevHash: string;
  locked?: boolean;
  tampered?: boolean;
};

const encoder = new TextEncoder();

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function appendAuditEvent(
  current: AuditEvent[],
  event: Omit<AuditEvent, "id" | "timestamp" | "hash" | "prevHash">,
): Promise<AuditEvent[]> {
  const previous = current[current.length - 1];
  const prevHash = previous?.hash ?? "0".repeat(64);
  const timestamp = new Date().toISOString();
  const payload = JSON.stringify({
    caseId: event.caseId,
    label: event.label,
    detail: event.detail,
    timestamp,
    prevHash,
  });
  const hash = await sha256(payload);
  return [
    ...current,
    {
      ...event,
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      timestamp,
      hash,
      prevHash,
    },
  ];
}
