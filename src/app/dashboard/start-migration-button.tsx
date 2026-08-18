"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StartMigrationButton({ siteId }: { siteId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "starting" | "error">("idle");

  async function handleClick() {
    setStatus("starting");
    const res = await fetch("/api/migrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId }),
    });

    if (!res.ok) {
      setStatus("error");
      return;
    }

    setStatus("idle");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={status === "starting"}
      className="rounded-full bg-violet-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-violet-300 disabled:opacity-50"
    >
      {status === "starting"
        ? "Starting…"
        : status === "error"
          ? "Failed — retry"
          : "Start migration"}
    </button>
  );
}
