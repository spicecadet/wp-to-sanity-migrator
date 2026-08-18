import Link from "next/link";
import { Show, SignInButton } from "@clerk/nextjs";

const valueStats = [
  { label: "Posts auto-handled", value: "78%" },
  { label: "Review queue", value: "22%" },
  { label: "Time saved", value: "4.2x" },
];

const workflowSteps = [
  "Connect WordPress site",
  "AI classifies content and confidence",
  "Low-confidence items pause for review",
  "Sanity receives structured content",
  "Live site refreshes with ISR + webhook updates",
];

const pillars = [
  {
    title: "Product story",
    text: "A self-serve migration platform that helps teams move messy WordPress content into a modern editorial stack without manual remapping.",
  },
  {
    title: "Architecture",
    text: "Auth, workflow orchestration, resilient AI routing, durable job state, and a customer dashboard keep the product real and demoable.",
  },
  {
    title: "Human review",
    text: "The AI handles the messy content; a reviewer approves or edits anything it is not confident enough to publish automatically.",
  },
  {
    title: "Vercel-native experience",
    text: "The result is a polished app that feels appropriate for a customer-facing assessment and live interview demo.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
              Vercel Technical Assessment
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
              WordPress → Sanity → Next.js
            </h1>
          </div>
          <div className="rounded-full border border-violet-400/40 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
            AI-assisted migration platform
          </div>
        </header>

        <section className="grid gap-8 pt-10 md:grid-cols-[1.35fr_0.65fr] md:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">
              Problem → Solution → Value
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Turn legacy WordPress content into a live modern editorial experience.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              This assessment focuses on a self-serve migration product for sites on WordPress,
              using AI to handle the content transformation that a typical import script cannot, as well as a human
              review loop to maintain trust and quality.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="rounded-full bg-violet-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-violet-300"
                >
                  Go to dashboard
                </Link>
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="rounded-full bg-violet-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-violet-300">
                    Start migration
                  </button>
                </SignInButton>
              </Show>
              <button className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Review workflow
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {valueStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-violet-950/20"
              >
                <p className="text-3xl font-semibold text-white">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-white">Assessment focus areas</h3>
            <span className="text-sm text-slate-400">Built for interviews and product narratives</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-slate-900/80 p-5"
              >
                <h4 className="text-lg font-semibold text-violet-300">{pillar.title}</h4>
                <p className="mt-3 text-sm leading-6 text-slate-300">{pillar.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-violet-500/20 bg-violet-500/5 p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h3 className="text-xl font-semibold text-white">Migration workflow</h3>
            <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-violet-200">
              durable + reviewable
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-5">
            {workflowSteps.map((step, index) => (
              <div
                key={step}
                className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
              >
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-violet-400 text-sm font-bold text-slate-950">
                  {index + 1}
                </div>
                <p className="text-sm leading-6 text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
