"use client";

import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import ScenarioList from "@/components/ScenarioList";
import { scenariosByFeature, FEATURE_META } from "@/lib/scenarios";

export default function SmallTalkPage() {
  return (
    <OnboardingGate>
      <PageHeader
        emoji={FEATURE_META.smalltalk.emoji}
        title="Small Talk"
        subtitle="Inicia, sostiene y cierra conversaciones casuales sin sonar forzado."
      />
      <div className="px-5 pb-28 pt-3">
        <ScenarioList scenarios={scenariosByFeature("smalltalk")} />
      </div>
      <BottomNav />
    </OnboardingGate>
  );
}
