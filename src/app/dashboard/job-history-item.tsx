"use client";

import { useState } from "react";
import { BeforeAfter } from "./before-after";

type PostRecord = {
  id: string;
  title: string;
  status: string;
  confidence: number | null;
  originalHtml: string | null;
  transformedContent: unknown;
};

const postStatusClass: Record<string, string> = {
  auto_migrated: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  approved: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  edited: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  needs_review: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  rejected: "border-rose-400/30 bg-rose-400/10 text-rose-200",
};

export function JobHistoryItem({
  siteName,
  statusLabel,
  summary,
  posts,
}: {
  siteName: string;
  statusLabel: string;
  summary: string;
  posts: PostRecord[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <li className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="font-medium text-white">{siteName}</p>
        <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.1em] text-violet-200">
          {statusLabel}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-400">{summary}</p>

      {posts.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-3 text-xs font-medium text-violet-300 hover:text-violet-200"
          >
            {open ? "Hide posts" : `View ${posts.length} posts`}
          </button>

          {open && (
            <ul className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="rounded-lg border border-white/5 bg-black/20 p-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-white">{post.title}</p>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
                        postStatusClass[post.status] ??
                        "border-white/15 text-slate-300"
                      }`}
                    >
                      {post.status.replace("_", " ")}
                    </span>
                  </div>
                  {post.confidence !== null && (
                    <p className="mt-1 text-xs text-slate-500">
                      confidence {post.confidence.toFixed(2)}
                    </p>
                  )}
                  <BeforeAfter
                    originalHtml={post.originalHtml}
                    transformedContent={post.transformedContent}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </li>
  );
}
