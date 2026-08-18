const styleClass: Record<string, string> = {
  h2: "text-2xl font-semibold text-slate-900 mt-8 mb-2",
  h3: "text-xl font-semibold text-slate-900 mt-6 mb-2",
  blockquote: "border-l-2 border-slate-300 pl-4 italic text-slate-600",
  normal: "text-slate-700 leading-7",
};

/**
 * Editorial-styled renderer for the public migrated site. Same safe
 * approach as the dashboard's preview: only ever renders `.text` strings
 * as React children, never raw HTML, since this content originated from
 * an untrusted WordPress source.
 */
export function PortableTextBody({ blocks }: { blocks: unknown }) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, i) => {
        if (!block || typeof block !== "object" || !("_type" in block)) {
          return null;
        }

        if (block._type === "code" && "code" in block) {
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-sm text-slate-100"
            >
              {String(block.code)}
            </pre>
          );
        }

        if (
          block._type === "table" &&
          "rows" in block &&
          Array.isArray(block.rows)
        ) {
          return (
            <table key={i} className="w-full border-collapse text-sm">
              <tbody>
                {block.rows.map((row: unknown, r: number) => (
                  <tr key={r}>
                    {Array.isArray(row) &&
                      row.map((cell, c) => (
                        <td
                          key={c}
                          className="border border-slate-200 px-3 py-2 text-slate-700"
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
                isListItem ? " pl-5 before:mr-2 before:content-['•']" : ""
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
