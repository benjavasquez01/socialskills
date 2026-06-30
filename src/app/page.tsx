"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import { dailyScenario, FEATURE_META } from "@/lib/scenarios";
import { getAttempts, getProfile } from "@/lib/storage";
import { Attempt, FeatureKey } from "@/lib/types";

const GOAL_TO_FEATURE: Record<string, FeatureKey> = {
  "Hablar con mas claridad": "articulacion",
  "Ordenar mis ideas al hablar": "estructura",
  "Small talk": "smalltalk",
  "Presentarme mejor": "simulador",
};

const FEATURE_HREF: Record<FeatureKey, string> = {
  simulador: "/practice",
  articulacion: "/articulation",
  estructura: "/structure",
  smalltalk: "/smalltalk",
};

export default function HomePage() {
  return (
    <OnboardingGate>
      <HomeContent />
      <BottomNav />
    </OnboardingGate>
  );
}

function HomeContent() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [goal, setGoal] = useState<string | null>(null);
  const daily = dailyScenario();

  useEffect(() => {
    setAttempts(getAttempts());
    setGoal(getProfile().goal);
  }, []);

  const total = attempts.length;
  const secondAttempts = attempts.filter((a) => a.attemptNo >= 2).length;
  const last7 = attempts.filter((a) => a.createdAt > Date.now() - 7 * 86_400_000);
  const distinctDays = new Set(
    last7.map((a) => new Date(a.createdAt).toDateString())
  ).size;
  const recommended = goal ? GOAL_TO_FEATURE[goal] : null;

  return (
    <div className="pb-28">
      <header className="px-5 pb-2 pt-7">
        <p className="text-[13px] font-medium text-ink-faint">Tu entrenador de comunicacion</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">ClearTalk</h1>
      </header>

      {/* Daily Speaking Drill — accion principal */}
      <section className="px-5">
        <Link
          href={`/practice/${daily.id}`}
          className="block rounded-xl2 bg-gradient-to-br from-brand to-brand-dark p-5 text-white shadow-md transition active:scale-[0.99]"
        >
          <p className="text-[12px] font-semibold uppercase tracking-wide text-white/75">
            Practica de hoy · {daily.targetSec}s
          </p>
          <h2 className="mt-1 text-[19px] font-bold leading-tight">{daily.title}</h2>
          <p className="mt-1.5 text-[14px] leading-snug text-white/90">{daily.prompt}</p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-bold text-brand">
            🎙️ Practica hablando 3 min
          </span>
        </Link>
      </section>

      {/* Progreso rapido */}
      <section className="mt-4 grid grid-cols-3 gap-2.5 px-5">
        <Stat value={total} label="Grabaciones" />
        <Stat value={distinctDays} label="Dias activos (7d)" />
        <Stat value={secondAttempts} label="Segundos intentos" />
      </section>

      {/* Recomendado por objetivo */}
      {recommended && (
        <section className="mt-5 px-5">
          <h3 className="mb-2 text-sm font-bold text-ink">Recomendado para tu objetivo</h3>
          <Link
            href={FEATURE_HREF[recommended]}
            className="flex items-center gap-3 rounded-xl2 border border-brand/30 bg-brand-soft p-4"
          >
            <span className="text-2xl">{FEATURE_META[recommended].emoji}</span>
            <div className="flex-1">
              <p className="text-[15px] font-bold text-ink">{FEATURE_META[recommended].title}</p>
              <p className="text-[13px] text-ink-soft">{FEATURE_META[recommended].tagline}</p>
            </div>
            <span className="text-brand">→</span>
          </Link>
        </section>
      )}

      {/* Areas de entrenamiento */}
      <section className="mt-5 px-5">
        <h3 className="mb-2 text-sm font-bold text-ink">Areas de entrenamiento</h3>
        <div className="grid grid-cols-2 gap-2.5">
          {(Object.keys(FEATURE_META) as FeatureKey[]).map((f) => (
            <Link
              key={f}
              href={FEATURE_HREF[f]}
              className="rounded-xl2 border border-line bg-surface p-4 shadow-sm transition active:scale-[0.98]"
            >
              <span className="text-2xl">{FEATURE_META[f].emoji}</span>
              <p className="mt-2 text-[15px] font-bold text-ink">{FEATURE_META[f].title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-ink-soft">
                {FEATURE_META[f].tagline}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3 text-center">
      <p className="text-xl font-extrabold text-brand">{value}</p>
      <p className="mt-0.5 text-[10px] leading-tight text-ink-faint">{label}</p>
    </div>
  );
}
