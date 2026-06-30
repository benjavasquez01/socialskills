"use client";

import { use } from "react";
import Link from "next/link";
import PracticeSession from "@/components/PracticeSession";
import { getScenario } from "@/lib/scenarios";

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const scenario = getScenario(id);

  if (!scenario) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-ink-soft">No encontramos ese escenario.</p>
        <Link href="/" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return <PracticeSession scenario={scenario} />;
}
