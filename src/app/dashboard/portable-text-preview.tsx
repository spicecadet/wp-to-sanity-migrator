const styleClass: Record<string, string> = {
  h2: "text-base font-semibold text-white",
  h3: "text-sm font-semibold text-white",
  blockquote: "border-l-2 border-violet-400/40 pl-3 italic text-slate-300",
  normal: "text-slate-300",
};

/**
 * Renders the AI's structured output for a human to visually compare
 * against the raw source. Only ever renders block/span `.text` strings as
 * React children (auto-escaped) — never raw HTML — so this is safe against
 * content pulled from an untrusted WordPress source.
 */
export function PortableTextPreview({ blocks }: { blocks: unknown }) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return <p className="text-xs italic text-slate-500">No content.</p>;
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      {blocks.map((block, i) => {
        if (!block || typeof block !== "object" || !("_type" in block)) {
          return null;
        }

        if (block._type === "code" && "code" in block) {
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-lg bg-black/40 p-3 font-mono text-xs text-slate-200"
            >
              {String(block.code)}
            </pre>
          );
        }

        if (block._type === "table" && "rows" in block && Array.isArray(block.rows)) {
          return (
            <table key={i} className="w-full border-collapse text-xs">
              <tbody>
                {block.rows.map((row: unknown, r: number) => (
                  <tr key={r}>
                    {Array.isArray(row) &&
                      row.map((cell, c) => (
                        <td
                          key={c}
                          className="border border-white/10 px-2 py-1 text-slate-300"
                        >
                          {String(cell)}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }

        if (block._type === "block" && "children" in block) {
          const children = Array.isArray(block.children) ? block.children : [];
          const text = children
            .map((span: unknown) =>
              span && typeof span === "object" && "text" in span
                ? String(span.text)
                : "",
            )
            .join("");
          const style =
            "style" in block && typeof block.style === "string"
              ? block.style
              : "normal";
          const isListItem = "listItem" in block && Boolean(block.listItem);

          return (
            <p
              key={i}
              className={`${styleClass[style] ?? styleClass.normal}${
                isListItem ? " pl-4 before:mr-2 before:content-['•']" : ""
              }`}
            >
              {text}
            </p>
          );
        }

        return null;
      })}
    </div>
  );
}
