"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import { StatusPill } from "@/components/StatusDot";
import { getAttempts, deleteAttempt } from "@/lib/storage";
import { DIM_LABEL } from "@/lib/feedback";
import { Attempt, DimensionKey } from "@/lib/types";

export default function HistoryPage() {
  return (
    <OnboardingGate>
      <HistoryContent />
      <BottomNav />
    </OnboardingGate>
  );
}

function HistoryContent() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const refresh = () => setAttempts(getAttempts());
  useEffect(refresh, []);

  const remove = (id: string) => {
    deleteAttempt(id);
    refresh();
  };

  // Progreso por dimension: promedio de las ultimas 5 grabaciones.
  const recent = attempts.slice(0, 5);
  const dimAvg = aggregateDimensions(recent);

  if (attempts.length === 0) {
    return (
      <>
        <PageHeader emoji="📈" title="Historial" subtitle="Aqui veras tus grabaciones y progreso." />
        <div className="flex flex-col items-center px-6 pt-16 text-center">
          <p className="text-5xl">🎙️</p>
          <p className="mt-3 text-[15px] text-ink-soft">Aun no tienes grabaciones.</p>
          <Link
            href="/"
            className="mt-4 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
          >
            Empezar la practica de hoy
          </Link>
        </div>
      </>
    );
  }

  return (
    <div className="pb-28">
      <PageHeader emoji="📈" title="Historial" subtitle={`${attempts.length} grabaciones`} />

      {/* Progreso por dimensiones */}
      {dimAvg.length > 0 && (
        <section className="px-5 pt-2">
          <h2 className="mb-2 text-sm font-bold text-ink">Progreso reciente</h2>
          <div className="rounded-xl2 border border-line bg-surface p-4">
            {dimAvg.map((d) => (
              <div key={d.dim} className="mb-2.5 last:mb-0">
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="font-medium text-ink-soft">{DIM_LABEL[d.dim]}</span>
                  <span className="font-semibold text-ink">{d.value}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${d.value}%`,
                      background: d.value >= 80 ? "#1f9d6b" : d.value >= 55 ? "#d98a00" : "#d6453d",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lista de grabaciones */}
      <section className="px-5 pt-5">
        <h2 className="mb-2 text-sm font-bold text-ink">Grabaciones</h2>
        <div className="space-y-2">
          {attempts.map((a) => (
            <div key={a.id} className="rounded-xl2 border border-line bg-surface p-4">
              <button
                onClick={() => setOpen(open === a.id ? null : a.id)}
                className="flex w-full items-start justify-between gap-3 text-left"
              >
                <div className="flex-1">
                  <p className="text-[14px] font-bold leading-tight text-ink">{a.scenarioTitle}</p>
                  <p className="mt-0.5 text-[11px] text-ink-faint">
                    {formatDate(a.createdAt)} · Intento {a.attemptNo} · {a.durationSec}s ·{" "}
                    {a.analysis.metrics.fillerCount} muletillas
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-lg font-extrabold text-brand">{a.analysis.overall}</span>
                </div>
              </button>

              {open === a.id && (
                <div className="mt-3 border-t border-line pt-3">
                  {a.audio && (
                    <audio controls src={a.audio} className="mb-3 w-full" />
                  )}
                  {a.transcript && (
                    <p className="mb-3 text-[13px] italic leading-snug text-ink-soft">
                      "{a.transcript}"
                    </p>
                  )}
                  <div className="space-y-1.5">
                    {a.analysis.items.map((it, i) => (
                      <div key={i} className="flex items-start justify-between gap-2">
                        <p className="flex-1 text-[12px] leading-snug text-ink-soft">
                          <span className="font-semibold text-ink">{it.label}:</span> {it.message}
                        </p>
                        <StatusPill status={it.status} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <Link
                      href={`/practice/${a.scenarioId}`}
                      className="rounded-full bg-brand px-4 py-1.5 text-[12px] font-bold text-white"
                    >
                      Repetir ejercicio
                    </Link>
                    <button
                      onClick={() => remove(a.id)}
                      className="text-[12px] font-medium text-bad"
                    >
                      Borrar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function aggregateDimensions(attempts: Attempt[]): { dim: DimensionKey; value: number }[] {
  const sums: Partial<Record<DimensionKey, { total: number; n: number }>> = {};
  for (const a of attempts) {
    for (const [dim, score] of Object.entries(a.analysis.scores)) {
      const d = dim as DimensionKey;
      if (!sums[d]) sums[d] = { total: 0, n: 0 };
      sums[d]!.total += score as number;
      sums[d]!.n += 1;
    }
  }
  return (Object.entries(sums) as [DimensionKey, { total: number; n: number }][])
    .map(([dim, v]) => ({ dim, value: Math.round(v.total / v.n) }))
    .sort((a, b) => a.value - b.value);
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("es", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
