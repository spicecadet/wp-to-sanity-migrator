import { generateObject } from "ai";
import { z } from "zod";
import type { MessyWpPost } from "@/fixtures/messy-wp-posts";

const textBlock = z.object({
  _type: z.literal("block"),
  style: z.enum(["normal", "h2", "h3", "blockquote"]),
  listItem: z.enum(["bullet", "number"]).optional(),
  children: z.array(
    z.object({ _type: z.literal("span"), text: z.string() }),
  ),
});

const codeBlock = z.object({
  _type: z.literal("code"),
  code: z.string(),
});

const tableBlock = z.object({
  _type: z.literal("table"),
  rows: z.array(z.array(z.string())),
});

const portableTextItem = z.union([textBlock, codeBlock, tableBlock]);

const classifySchema = z.object({
  portableText: z.array(portableTextItem),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe(
      "How confident you are that this transform is safe to publish without human review.",
    ),
  issues: z
    .array(z.string())
    .describe(
      "Anything ambiguous, broken, or lossy about the source content that a human should know about.",
    ),
});

export type ClassifyPostResult = z.infer<typeof classifySchema>;

function buildPrompt(post: MessyWpPost) {
  return `You are migrating a WordPress post to a structured content schema (a simplified Portable Text).

Convert the HTML body into an array of items, each one of:
- A text block: "style" (normal, h2, h3, or blockquote), optional "listItem" ("bullet" or "number" — set this on each list item block instead of emitting raw <ul>/<ol> markup), and "children" (spans with "text").
- A code block: { "_type": "code", "code": "..." } for <pre>/<code> content.
- A table block: { "_type": "table", "rows": [["cell", "cell"], ...] } for <table> content — pad missing cells with an empty string rather than dropping the row.

There is no image block type yet (media assets are resolved separately) and no other block types — anything that doesn't fit (embeds, unrecognized shortcodes, page-builder wrapper markup with no real content) should be dropped and called out in "issues", not forced into the wrong block type.

Report:
- "confidence": 0-1, how safe this transform is to publish automatically without a human reviewing it. This measures fidelity to the source content, not structural type coverage — a well-formed list, table, or code block should not lower confidence just for using those types. Lower the score for unclosed/unrecognized shortcodes, ambiguous custom fields, dropped content, or anything you had to guess at.
- "issues": a short list of anything you had to guess at, drop, or flag for a human.

Title: ${post.title}

Raw HTML body:
${post.contentHtml}

Custom fields (ACF), which may be inconsistently typed across posts:
${JSON.stringify(post.acf, null, 2)}`;
}

// Same-provider fallback first (cheaper/faster, absorbs rate limits or a
// degraded sonnet-5), then a cross-provider fallback so classification
// survives a full Anthropic outage, not just one model's issues.
const FALLBACK_MODELS = ["anthropic/claude-haiku-4.5", "openai/gpt-5.6-sol"];

export async function classifyPost(
  post: MessyWpPost,
): Promise<ClassifyPostResult> {
  "use step";

  const { object } = await generateObject({
    model: "anthropic/claude-sonnet-5",
    schema: classifySchema,
    prompt: buildPrompt(post),
    providerOptions: {
      gateway: { models: FALLBACK_MODELS },
    },
  });

  return object;
}
