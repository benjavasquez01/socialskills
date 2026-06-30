"use client";

import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import ScenarioList from "@/components/ScenarioList";
import { scenariosByFeature, FEATURE_META } from "@/lib/scenarios";

export default function ArticulationPage() {
  return (
    <OnboardingGate>
      <PageHeader
        emoji={FEATURE_META.articulacion.emoji}
        title="Articulacion y claridad"
        subtitle="Trabaja ritmo, pausas y muletillas para sonar mas claro."
      />
      <div className="px-5 pb-28 pt-3">
        <ScenarioList scenarios={scenariosByFeature("articulacion")} />
      </div>
      <BottomNav />
    </OnboardingGate>
  );
}
