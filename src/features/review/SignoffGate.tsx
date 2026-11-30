import type { ReactNode } from "react";
import { Banner, Badge } from "@/ui/primitives";
import type { ReviewApprovalGate } from "@/api/types";

const LEVEL_LABEL: Record<string, string> = {
  manager: "Manager sign-off",
  partner: "Partner sign-off",
  gc: "GC sign-off",
};

/**
 * Deterministic, server-computed sign-off gate. This is review governance that
 * travels with the document: before sending to a counterparty, it tells you
 * whether the deal needs manager, partner, or GC approval and why.
 * Never recomputed client-side.
 *
 * `action` (the "Record sign-off in document" button) renders INSIDE the banner
 * so the primary action sits with its context, matching the "Re-run review"
 * button in the stale-document banner.
 */
export function SignoffGate({
  gate,
  action,
  incomplete = false,
}: {
  gate: ReviewApprovalGate;
  action?: ReactNode;
  /** Part of the document was not reviewed: never say "Clear to send". */
  incomplete?: boolean;
}) {
  if (incomplete && !gate.required) {
    return (
      <Banner tone="warn">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong>Not cleared: review incomplete</strong>
          <Badge tone="yellow">Part not reviewed</Badge>
        </div>
        <p className="small" style={{ margin: "4px 0 0" }}>
          Part of this document was not reviewed, so Draft360 cannot say it is clear to send. Review the
          rest before relying on this result.
        </p>
      </Banner>
    );
  }
  if (!gate.required) {
    return (
      <Banner tone="info">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong>No sign-off required</strong>
          <Badge tone="green">Clear to send</Badge>
        </div>
        {gate.summary && <p className="small muted" style={{ margin: "4px 0 0" }}>{gate.summary}</p>}
        {action && <div className="signoff__action">{action}</div>}
      </Banner>
    );
  }

  return (
    <Banner tone="danger">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <strong>Sign-off required before sending</strong>
        {gate.level && <Badge tone="red">{LEVEL_LABEL[gate.level] ?? gate.level}</Badge>}
      </div>
      {gate.summary && <p className="small" style={{ margin: "6px 0" }}>{gate.summary}</p>}
      {gate.dealBreakerCount > 0 && (
        <p className="small" style={{ margin: "0 0 4px" }}>
          {gate.dealBreakerCount} deal-breaker{gate.dealBreakerCount === 1 ? "" : "s"} flagged.
        </p>
      )}
      {gate.reasons.length > 0 && (
        <ul className="signoff__reasons small">
          {gate.reasons.slice(0, 6).map((r, i) => (
            <li key={i}>
              {r.clauseName ? <strong>{r.clauseName}: </strong> : null}
              {r.reason ?? r.level}
            </li>
          ))}
        </ul>
      )}
      {action && <div className="signoff__action">{action}</div>}
    </Banner>
  );
}
