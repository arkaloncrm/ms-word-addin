import { useEffect, useState } from "react";
import { errorMessage } from "@/api/errors";
import { ViewHeader } from "@/ui/ViewHeader";
import { Button, Banner, Spinner, LiveRegion } from "@/ui/primitives";
import { FilterChips, type FilterChipOption } from "@/ui/FilterChips";
import { DistributionBar, type DistributionSegment } from "@/ui/DistributionBar";
import { CheckIcon, PlusIcon } from "@/ui/icons";
import { useAuthorityScan } from "./useAuthorityScan";
import { getExtractCoverage } from "./extract";
import { AuthorityItem } from "./AuthorityItem";
import { CitationStyle } from "./CitationStyle";
import { insertTableOfAuthorities } from "@/office/citations";
import { canAnnotate, paintCritiques, clearCritiques, type CritiqueItem } from "@/office/annotations";
import type { AuthorityResult } from "@/api/authority";
import { citationAuthorityAvailable } from "@/community/gating";
import { isCommunity } from "@/community/edition";
import { UpgradeGate } from "@/ui/UpgradeGate";
import "./authority.css";

/** Which summary bucket a citation result falls in (drives the filter chips). */
function groupOf(r: AuthorityResult): "verified" | "no_match" | "other" {
  if (r.verdict === "verified") return "verified";
  if (r.verdict === "no_match") return "no_match";
  return "other";
}

export function AuthorityView() {
  const { state, run, reset } = useAuthorityScan();
  const [toaBusy, setToaBusy] = useState(false);
  const [toaDone, setToaDone] = useState(false);
  // Persistent confirmation after insertion (the table lands at the cursor, which
  // may be off-screen, so a 1.5s button flash is not enough to tell the user it
  // happened). Cleared when a fresh insert starts.
  const [toaNote, setToaNote] = useState<string | null>(null);
  const [toaError, setToaError] = useState<string | null>(null);
  // Active verdict filters. Empty = show everything; otherwise show the union of
  // the selected buckets. The caller owns the set (FilterChips is presentational).
  const [filter, setFilter] = useState<ReadonlySet<string>>(new Set());
  function toggleFilter(key: string) {
    setFilter((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const busy = state.status === "reading" || state.status === "scanning";
  // Coverage of the last extraction, so the cap never overstates what we
  // checked. Only trustworthy once extraction has run (scanning / done); during
  // "reading" it still holds the previous scan's numbers.
  const coverage = getExtractCoverage();
  const extracted = state.status === "scanning" || state.status === "done";
  const capped = extracted && coverage.detected > coverage.checked;
  const verified = state.results.filter((r) => r.verdict === "verified");
  const verifiedWithNames = verified.filter((r) => r.caseName);
  const noMatch = state.results.filter((r) => r.verdict === "no_match").length;
  const other = state.results.length - verified.length - noMatch;

  // Native inline critiques: underline the unresolved citations in the document
  // itself (Word's writing-assistance surface), not just in this pane.
  const [flagged, setFlagged] = useState(false);
  const [flagBusy, setFlagBusy] = useState(false);
  const [flagNote, setFlagNote] = useState<string | null>(null);
  const unresolvedCritiques: CritiqueItem[] = state.results
    .filter((r) => r.verdict === "no_match" || r.verdict === "unrecognized")
    .map((r) => ({ text: r.raw, color: "Red" }));

  async function toggleFlag() {
    setFlagBusy(true);
    setFlagNote(null);
    try {
      if (flagged) {
        await clearCritiques();
        setFlagged(false);
      } else {
        // paintCritiques is best-effort and can NEVER throw (it swallows per-item
        // failures and ends in .catch(() => 0)), so its count is the only signal
        // that anything was actually painted. Flipping to "flagged" blind claimed
        // N flags were in the document when there could be zero: annotations need
        // WordApi 1.7+, and a clause edited since the scan will not be found.
        const painted = await paintCritiques(unresolvedCritiques);
        if (painted === 0) {
          setFlagNote("Could not flag these in this version of Word.");
          return;
        }
        if (painted < unresolvedCritiques.length) {
          setFlagNote(
            `Flagged ${painted} of ${unresolvedCritiques.length}. The rest could not be located in the document.`,
          );
        }
        setFlagged(true);
      }
    } finally {
      setFlagBusy(false);
    }
  }

  // Clear our critiques when leaving the view so they never linger.
  useEffect(() => () => void clearCritiques(), []);

  async function insertToA() {
    setToaBusy(true);
    setToaError(null);
    setToaNote(null);
    const n = verifiedWithNames.length;
    try {
      await insertTableOfAuthorities(
        verifiedWithNames.map((r) => ({ caseName: r.caseName!, raw: r.raw })),
      );
      setToaDone(true);
      setTimeout(() => setToaDone(false), 1500);
      setToaNote(
        `Inserted a Table of Authorities with ${n} case${n === 1 ? "" : "s"} at your cursor. Word scrolled to it. Reposition it (e.g. to the front) if you need it elsewhere.`,
      );
    } catch (e) {
      setToaError(errorMessage(e));
    } finally {
      setToaBusy(false);
    }
  }

  if (state.status === "idle") {
    return (
      <div className="stack authority-view">
        {isCommunity() ? (
          // Draft360 checks case citations against CourtListener, a free database
          // of US court decisions. Say so plainly: Australian cases and
          // legislation are not checked yet (the Legal Sources build adds them).
          <ViewHeader
            title="Authority check"
            info="Checks the US case citations in the document against CourtListener, a free database of US court decisions. Found means a matching case exists, not that it is still good law. No match can mean a made-up, mistyped or unreported citation, so check it yourself before you rely on it. Australian cases and legislation are not checked yet."
            subtitle="Check that the US case citations in this document point to real decisions. Australian citations are not checked yet."
          />
        ) : (
          <ViewHeader
            title="Authority check"
            info="Checks every case and statute citation in the document against the hosted US corpus. Found means a real matching authority exists, not that it is still good law, so confirm its current treatment before relying on it. No match can mean a hallucinated, mis-typed, or unreported citation, so confirm it yourself before you rely on it or file."
            subtitle="Verify every case and statute citation in this document against the hosted US corpus. Catch citations that do not resolve to a real authority before you file or send."
          />
        )}
        {citationAuthorityAvailable() ? (
          <Button variant="primary" className="btn--cta" onClick={run}>
            Check citations
          </Button>
        ) : (
          <UpgradeGate title="Add a CourtListener token to check US case citations" notYet={false}>
            Add your free CourtListener API token in Settings to check that US case citations are
            real. It does not cover Australian cases, legislation or good-law checks yet.
          </UpgradeGate>
        )}
      </div>
    );
  }

  return (
    <div className="stack authority-view">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1 className="view-title">Authority check</h1>
        {state.status === "done" && (
          <Button variant="ghost" size="sm" onClick={reset}>
            <PlusIcon size={13} /> New check
          </Button>
        )}
      </div>

      {busy && (
        <div className="row authority-progress">
          <Spinner />
          <LiveRegion>
            <span className="small muted">
              {state.status === "reading"
                ? "Reading the document..."
                : `Checking ${state.results.length} of ${state.total} citation${state.total === 1 ? "" : "s"}...`}
            </span>
          </LiveRegion>
        </div>
      )}

      {state.status === "error" && state.error && <Banner tone="danger">{state.error}</Banner>}
      {state.status === "done" && state.error && <Banner tone="warn">{state.error}</Banner>}

      {state.status === "done" && state.total === 0 && (
        <Banner tone="info">
          No US case or statute citations were found. This looks for US-style citations such as
          "347 U.S. 483" or "18 U.S.C. § 1030". Australian citations such as "[1992] HCA 23" or
          "Privacy Act 1988 (Cth) s 6" are not checked yet.
        </Banner>
      )}

      {capped && (
        <Banner tone="warn">
          Showing the first {coverage.checked} of {coverage.detected} citations detected. The
          remaining {coverage.detected - coverage.checked} were not checked to stay within limits.
        </Banner>
      )}

      {state.results.length > 0 &&
        (() => {
          // Clickable filter chips replace the static count badges: tap a bucket
          // to narrow the list to those verdicts (empty selection shows all).
          const chips: FilterChipOption[] = [];
          if (verified.length) chips.push({ key: "verified", label: "Found", count: verified.length, tone: "yellow" });
          if (noMatch) chips.push({ key: "no_match", label: "No match", count: noMatch, tone: "red" });
          if (other) chips.push({ key: "other", label: "Unresolved", count: other, tone: "neutral" });
          const shown =
            filter.size === 0 ? state.results : state.results.filter((r) => filter.has(groupOf(r)));
          const segments: DistributionSegment[] = [
            { tone: "yellow", count: verified.length, label: "found" },
            { tone: "neutral", count: other, label: "unresolved" },
            { tone: "red", count: noMatch, label: "no match" },
          ];
          return (
            <>
              {chips.length > 1 && (
                <DistributionBar
                  segments={segments}
                  ariaLabel={`${verified.length} found, ${other} unresolved, ${noMatch} no match`}
                />
              )}
              {chips.length > 1 && (
                <FilterChips
                  options={chips}
                  active={filter}
                  onToggle={toggleFilter}
                  ariaLabel="Filter citations by result"
                />
              )}
              <div className="stack">
                {shown.map((r) => (
                  <AuthorityItem key={r.raw} result={r} />
                ))}
              </div>
            </>
          );
        })()}

      {/* One grouped footer action row: Insert ToA is the single prominent
          action; Check citation style sits beside it as a ghost trigger (and
          expands its own results below when run). No stacked full-width buttons. */}
      {state.status === "done" && state.results.length > 0 && (
        <div className="stack" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
            {verifiedWithNames.length > 0 && (
              <Button
                variant="default"
                onClick={insertToA}
                loading={toaBusy}
                style={{ flex: "1 1 auto" }}
              >
                {toaDone ? (
                  <>
                    <CheckIcon size={14} /> Table of Authorities inserted
                  </>
                ) : (
                  `Insert Table of Authorities (${verifiedWithNames.length})`
                )}
              </Button>
            )}
            <CitationStyle citations={state.results.map((r) => r.raw)} />
            {canAnnotate() && unresolvedCritiques.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => void toggleFlag()} loading={flagBusy}>
                {flagged
                  ? "Clear document flags"
                  : `Flag ${unresolvedCritiques.length} unresolved in Word`}
              </Button>
            )}
          </div>
          {flagNote && <Banner tone="warn">{flagNote}</Banner>}
          {verifiedWithNames.length > 0 && !toaNote && (
            <span className="small muted">
              Inserts at your cursor. Place the cursor where you want the table (e.g. front matter)
              before inserting.
            </span>
          )}
          {toaNote && (
            <LiveRegion>
              <Banner tone="success">{toaNote}</Banner>
            </LiveRegion>
          )}
          {toaError && <Banner tone="danger">{toaError}</Banner>}
        </div>
      )}
    </div>
  );
}
