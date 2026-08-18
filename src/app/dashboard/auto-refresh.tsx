"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Polls the server for fresh job/review state while a migration is active,
 * so the dashboard behaves like a live progress view instead of requiring
 * a manual reload to see a job move through queued -> running -> paused ->
 * completed.
 */
export function AutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      router.refresh();
    }, 3000);

    return () => clearInterval(interval);
  }, [active, router]);

  return null;
}
