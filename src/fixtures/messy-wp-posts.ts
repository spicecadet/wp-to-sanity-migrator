/**
 * Seeded "messy WordPress" content, standing in for a real WP REST API
 * response. Deliberately reproduces the failure modes deterministic import
 * scripts choke on: broken/unclosed shortcodes, page-builder markup,
 * inconsistent ACF field shapes, and an orphaned media reference.
 */
export type MessyWpMediaRef = {
  id: number;
  url: string;
  broken?: boolean;
};

export type MessyWpPost = {
  id: number;
  title: string;
  contentHtml: string;
  acf: Record<string, unknown>;
  mediaRefs: MessyWpMediaRef[];
};

export const MESSY_WP_FIXTURES: MessyWpPost[] = [
  {
    id: 101,
    title: "5 Tips for Faster Onboarding",
    contentHtml:
      '<p>Getting new hires up to speed is hard.</p>[gallery ids="204,205" columns="3"]<p>Here is what worked for us:</p><ul><li>Pair programming</li><li>Written runbooks</li></ul>',
    acf: { hero_image: 204, subtitle: "A practical guide", cta_label: null },
    mediaRefs: [
      {
        id: 204,
        url: "https://legacyblog.example.com/wp-content/uploads/2019/03/onboarding.jpg",
      },
    ],
  },
  {
    id: 102,
    title: "Our Q3 Product Roadmap",
    contentHtml:
      '<div class="fusion-builder-row"><div class="fusion-builder-column">[vc_column_text]Big things coming this quarter.[/vc_column_text]</div></div>',
    acf: {
      roadmap_pdf: 999,
      quarter: "Q3",
      owner: { name: "Priya", email: "priya@acme.test" },
    },
    mediaRefs: [
      {
        id: 999,
        url: "https://legacyblog.example.com/wp-content/uploads/2018/11/roadmap-old.pdf",
        broken: true,
      },
    ],
  },
  {
    id: 103,
    title: "Why We Switched to Remote-First",
    contentHtml:
      '<p>Two years ago we made the call.</p><p>[unclosed_shortcode attr="value"</p><p>It paid off.</p>',
    acf: { author_bio: "Founder & CEO, ten years in developer tools", featured: "yes" },
    mediaRefs: [],
  },
  {
    id: 104,
    title: "Customer Spotlight: Meridian Labs",
    contentHtml:
      "<p>Meridian Labs cut deploy time by 60%.</p><table><tr><td>Before</td><td>45 min</td></tr><tr><td>After</td></tr></table>",
    acf: { logo: 310, testimonial_quote: "Game changer.", rating: "5 stars" },
    mediaRefs: [
      {
        id: 310,
        url: "https://legacyblog.example.com/wp-content/uploads/2021/07/meridian-logo.png",
      },
    ],
  },
  {
    id: 105,
    title: "Engineering Blog Style Guide",
    contentHtml:
      "<h2>Headings</h2><p>Use sentence case.</p><h2>Code blocks</h2><pre><code>const x = 1;</code></pre>",
    acf: {},
    mediaRefs: [],
  },
];
