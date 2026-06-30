"use client";

import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import ScenarioList from "@/components/ScenarioList";
import { scenariosByFeature, FEATURE_META } from "@/lib/scenarios";

export default function PracticePage() {
  return (
    <OnboardingGate>
      <PageHeader
        emoji={FEATURE_META.simulador.emoji}
        title="Practicar"
        subtitle="Conversaciones reales: escucha la situacion, graba tu respuesta y recibe feedback."
      />
      <div className="px-5 pb-28 pt-3">
        <ScenarioList scenarios={scenariosByFeature("simulador")} />
      </div>
      <BottomNav />
    </OnboardingGate>
  );
}
