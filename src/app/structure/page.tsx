"use client";

import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import ScenarioList from "@/components/ScenarioList";
import { scenariosByFeature, FRAMEWORKS, FEATURE_META } from "@/lib/scenarios";
import { useState } from "react";

export default function StructurePage() {
  return (
    <OnboardingGate>
      <PageHeader
        emoji={FEATURE_META.estructura.emoji}
        title="Estructura oral"
        subtitle="Marcos simples para ordenar tus ideas mientras hablas."
      />
      <div className="px-5 pb-28 pt-3">
        <section className="mb-6">
          <h2 className="mb-2 text-sm font-bold text-ink">Marcos para hablar ordenado</h2>
          <div className="space-y-2">
            {FRAMEWORKS.map((f) => (
              <FrameworkCard key={f.id} name={f.name} steps={f.steps} example={f.example} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold text-ink">Practica con un marco</h2>
          <ScenarioList scenarios={scenariosByFeature("estructura")} />
        </section>
      </div>
      <BottomNav />
    </OnboardingGate>
  );
}

function FrameworkCard({
  name,
  steps,
  example,
}: {
  name: string;
  steps: string[];
  example: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl2 border border-line bg-surface p-4">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left">
        <span className="text-[15px] font-bold text-ink">{name}</span>
        <span className="text-ink-faint">{open ? "−" : "+"}</span>
      </button>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {steps.map((s, i) => (
          <span key={i} className="rounded-full bg-brand-soft px-2.5 py-1 text-[12px] font-medium text-brand-dark">
            {i + 1}. {s}
          </span>
        ))}
      </div>
      {open && (
        <p className="mt-3 rounded-lg bg-canvas p-3 text-[13px] italic leading-snug text-ink-soft">
          {example}
        </p>
      )}
    </div>
  );
}
