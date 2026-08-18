"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BeforeAfter } from "./before-after";

type ReviewItemProps = {
  postRecordId: string;
  title: string;
  confidence: number | null;
  issues: string[];
  originalHtml: string | null;
  transformedContent: unknown;
};

export function ReviewItem({
  postRecordId,
  title,
  confidence,
  issues,
  originalHtml,
  transformedContent,
}: ReviewItemProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() =>
    JSON.stringify(transformedContent, null, 2),
  );
  const [status, setStatus] = useState<"idle" | "submitting" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function submit(decision: "approved" | "edited" | "rejected") {
    setStatus("submitting");
    setError(null);

    let content: unknown;
    if (decision === "edited") {
      try {
        content = JSON.parse(draft);
      } catch {
        setStatus("error");
        setError("Edited content must be valid JSON.");
        return;
      }
    }

    const res = await fetch("/api/migrations/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postRecordId, decision, content }),
    });

    if (!res.ok) {
      setStatus("error");
      setError("Failed to submit review.");
      return;
    }

    router.refresh();
  }

  return (
    <li className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="font-medium text-white">{title}</p>
        <span className="text-xs text-slate-400">
          confidence {confidence?.toFixed(2) ?? "—"}
        </span>
      </div>

      {issues.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-400">
          {issues.map((issue, i) => (
            <li key={i}>{issue}</li>
          ))}
        </ul>
      )}

      <BeforeAfter
        originalHtml={originalHtml}
        transformedContent={transformedContent}
      />

      {editing ? (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={8}
          className="mt-3 w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-violet-400 focus:outline-none"
        />
      ) : null}

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={status === "submitting"}
          onClick={() => submit("approved")}
          className="rounded-full bg-violet-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-violet-300 disabled:opacity-50"
        >
          Approve
        </button>
        {editing ? (
          <button
            type="button"
            disabled={status === "submitting"}
            onClick={() => submit("edited")}
            className="rounded-full border border-violet-400/40 bg-violet-400/10 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-400/20 disabled:opacity-50"
          >
            Save &amp; approve
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Edit
          </button>
        )}
        <button
          type="button"
          disabled={status === "submitting"}
          onClick={() => submit("rejected")}
          className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          Reject
        </button>
      </div>
    </li>
  );
}
