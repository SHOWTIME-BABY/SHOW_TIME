"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { cn } from "@/lib/utils";

// Design review pages (Storybook only, under "Review/"). The agent writes one round per batch of
// visual decisions; Mía decides each proposal, adds notes, and copies the result back into the chat.
// Rendering the real components, before and after, is the point: judge the thing, not a picture.

export type Proposal = {
  id: string;
  title: string;
  /** What's wrong or undecided now. */
  problem: string;
  /** What the agent proposes, and why. */
  proposal: string;
  /** Two panels: the current or earlier look, and the proposal. */
  before?: React.ReactNode;
  after?: React.ReactNode;
  /** Panel labels; default "Before" / "Proposed". Use "Option A" / "Option B" for a choice. */
  beforeLabel?: string;
  afterLabel?: string;
  /** Instead of before/after: several options side by side. `highlight` marks the built or recommended one. */
  options?: { label: string; content: React.ReactNode; highlight?: boolean }[];
  /** Where the proposal comes from or what it changes (ADR, file, Wonder artboard). */
  refs?: string[];
};

type Decision = "accept" | "later" | "reject" | "";
type Decisions = Record<string, { decision: Decision; note: string }>;

const decisionLabels: Record<Exclude<Decision, "">, string> = { accept: "Accept", later: "Later", reject: "Reject" };

type ReviewRoundProps = {
  /** Unique, stable id ("2026-11-24-round-1"): decisions are kept in this browser under it. */
  id: string;
  title: string;
  date: string;
  intro: string;
  proposals: Proposal[];
};

export function ReviewRound({ id, title, date, intro, proposals }: ReviewRoundProps) {
  const storageKey = `showtime-review:${id}`;
  const [decisions, setDecisions] = useState<Decisions>({});
  const [copied, setCopied] = useState<"" | "copied" | "manual">("");

  // Keep decisions across reloads in this browser (a convenience: the copied text is what counts).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring saved decisions once, after mount
      if (saved) setDecisions(JSON.parse(saved));
    } catch {
      // Storage unavailable: start empty.
    }
  }, [storageKey]);

  function update(proposalId: string, change: Partial<{ decision: Decision; note: string }>) {
    setDecisions((current) => {
      const previous = current[proposalId] ?? { decision: "" as Decision, note: "" };
      const next = { ...current, [proposalId]: { ...previous, ...change } };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore: storage is only a convenience.
      }
      return next;
    });
    setCopied("");
  }

  const decided = proposals.filter((proposal) => decisions[proposal.id]?.decision).length;
  const summary = [
    `Design review: ${title} (${date}), ${decided} of ${proposals.length} decided`,
    ...proposals.map((proposal, index) => {
      const entry = decisions[proposal.id];
      const verdict = entry?.decision ? decisionLabels[entry.decision].toUpperCase() : "not decided";
      const note = entry?.note.trim() ? `\n   Note: ${entry.note.trim()}` : "";
      return `${index + 1}. ${proposal.title}: ${verdict}${note}`;
    }),
  ].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied("copied");
    } catch {
      setCopied("manual"); // Clipboard blocked: show the text to copy by hand.
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-lg pb-32">
      <header className="flex flex-col gap-sm">
        <p className="text-caption font-title text-muted-foreground uppercase">Design review · {date}</p>
        <h1 className="text-title-lg font-title">{title}</h1>
        <p className="max-w-3xl text-body text-muted-foreground">{intro}</p>
        <ol className="mt-sm flex flex-wrap gap-sm">
          {proposals.map((proposal, index) => {
            const decision = decisions[proposal.id]?.decision;
            return (
              <li key={proposal.id}>
                <a
                  href={`#${proposal.id}`}
                  className="inline-flex items-center gap-xs rounded-full border px-3 py-1 text-caption hover:bg-overlay-hover"
                >
                  {decision ? <CheckIcon aria-hidden className="size-3 text-primary" /> : null}
                  {index + 1}. {proposal.title}
                  {decision ? <span className="sr-only"> ({decisionLabels[decision]})</span> : null}
                </a>
              </li>
            );
          })}
        </ol>
      </header>

      {proposals.map((proposal, index) => {
        const entry = decisions[proposal.id] ?? { decision: "" as Decision, note: "" };
        return (
          <section
            key={proposal.id}
            id={proposal.id}
            aria-labelledby={`${proposal.id}-title`}
            className="flex scroll-mt-8 flex-col gap-md rounded-card border bg-card p-inset-lg"
          >
            <div className="flex flex-col gap-xs">
              <h2 id={`${proposal.id}-title`} className="text-title-md font-title">
                {index + 1}. {proposal.title}
              </h2>
              <p className="text-body text-muted-foreground">{proposal.problem}</p>
              <p className="text-body">
                <span className="font-title">Proposal: </span>
                {proposal.proposal}
              </p>
              {proposal.refs?.length ? (
                <p className="font-mono text-caption text-muted-foreground">{proposal.refs.join(" · ")}</p>
              ) : null}
            </div>

            {proposal.options ? (
              <div className="grid gap-md md:grid-cols-2 xl:grid-cols-4">
                {proposal.options.map((option) => (
                  <Panel key={option.label} label={option.label} highlight={option.highlight}>
                    {option.content}
                  </Panel>
                ))}
              </div>
            ) : (
              <div className="grid gap-md md:grid-cols-2">
                <Panel label={proposal.beforeLabel ?? "Before"}>{proposal.before}</Panel>
                <Panel label={proposal.afterLabel ?? "Proposed"} highlight>
                  {proposal.after}
                </Panel>
              </div>
            )}

            <div className="flex flex-col gap-md md:flex-row md:items-start">
              <Field label="Decision" group className="shrink-0">
                <ChoiceChips
                  type="single"
                  options={Object.entries(decisionLabels).map(([value, label]) => ({ value, label }))}
                  value={entry.decision}
                  onValueChange={(value) => update(proposal.id, { decision: value as Decision })}
                />
              </Field>
              <Field label="Note for the agent (optional)" htmlFor={`${proposal.id}-note`} className="flex-1">
                <textarea
                  id={`${proposal.id}-note`}
                  value={entry.note}
                  onChange={(event) => update(proposal.id, { note: event.target.value })}
                  placeholder="What to change, or why"
                  className="field-sizing-content min-h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-label outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
              </Field>
            </div>
          </section>
        );
      })}

      <div className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-inset-lg py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-sm">
          <div className="flex items-center justify-between gap-md">
            <p className="text-label text-muted-foreground" aria-live="polite">
              {decided} of {proposals.length} decided
              {copied === "copied" ? " · Copied: paste it in the chat" : ""}
            </p>
            <Button onClick={copy}>
              <CopyIcon aria-hidden />
              Copy decisions
            </Button>
          </div>
          {copied === "manual" && (
            <textarea
              readOnly
              aria-label="Decisions to copy"
              value={summary}
              onFocus={(event) => event.currentTarget.select()}
              className="h-32 w-full rounded-md border bg-card p-3 font-mono text-caption"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Panel({ label, highlight, children }: { label: string; highlight?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-sm rounded-card border p-inset-md", highlight && "border-primary")}>
      <p className={cn("text-caption font-title uppercase", highlight ? "text-primary" : "text-muted-foreground")}>{label}</p>
      <div className="flex flex-col gap-md">{children}</div>
    </div>
  );
}
