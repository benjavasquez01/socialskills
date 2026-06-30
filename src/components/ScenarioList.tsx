"use client";

import Link from "next/link";
import { Scenario } from "@/lib/types";
import { attemptsForScenario } from "@/lib/storage";
import { useEffect, useState } from "react";

export default function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const c: Record<string, number> = {};
    for (const s of scenarios) c[s.id] = attemptsForScenario(s.id).length;
    setCounts(c);
  }, [scenarios]);

  return (
    <div className="space-y-2.5">
      {scenarios.map((s) => (
        <Link
          key={s.id}
          href={`/practice/${s.id}`}
          className="block rounded-xl2 border border-line bg-surface p-4 shadow-sm transition active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h3 className="text-[15px] font-bold leading-tight text-ink">{s.title}</h3>
              <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-soft">{s.prompt}</p>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-faint">
                <span className="rounded-full bg-canvas px-2 py-0.5">~{s.targetSec}s</span>
                {counts[s.id] > 0 && (
                  <span className="rounded-full bg-ok/10 px-2 py-0.5 font-semibold text-ok">
                    {counts[s.id]} {counts[s.id] === 1 ? "intento" : "intentos"}
                  </span>
                )}
              </div>
            </div>
            <span className="text-xl text-brand">→</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
