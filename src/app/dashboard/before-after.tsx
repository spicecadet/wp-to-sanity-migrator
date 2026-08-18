import { PortableTextPreview } from "./portable-text-preview";

export function BeforeAfter({
  originalHtml,
  transformedContent,
}: {
  originalHtml: string | null;
  transformedContent: unknown;
}) {
  return (
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      <div className="rounded-lg border border-white/10 bg-black/20 p-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Before &middot; raw WordPress HTML
        </p>
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-xs text-slate-400">
          {originalHtml || "(no source content)"}
        </pre>
      </div>
      <div className="rounded-lg border border-white/10 bg-black/20 p-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          After &middot; migrated content
        </p>
        <PortableTextPreview blocks={transformedContent} />
      </div>
    </div>
  );
}
