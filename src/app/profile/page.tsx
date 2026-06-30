"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingGate from "@/components/OnboardingGate";
import BottomNav from "@/components/BottomNav";
import PageHeader from "@/components/PageHeader";
import { getProfile, saveProfile, getAttempts, deleteAllAttempts } from "@/lib/storage";
import { Profile } from "@/lib/types";

const TONES = ["natural", "profesional", "cercano", "directo"];

export default function ProfilePage() {
  return (
    <OnboardingGate>
      <ProfileContent />
      <BottomNav />
    </OnboardingGate>
  );
}

function ProfileContent() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [count, setCount] = useState(0);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setProfile(getProfile());
    setCount(getAttempts().length);
  }, []);

  if (!profile) return null;

  const setTone = (tone: string) => {
    const next = { ...profile, tone };
    setProfile(next);
    saveProfile(next);
  };

  const wipeAttempts = () => {
    deleteAllAttempts();
    setCount(0);
    setConfirming(false);
  };

  const redoOnboarding = () => {
    saveProfile({ ...profile, onboarded: false });
    router.push("/onboarding");
  };

  return (
    <div className="pb-28">
      <PageHeader emoji="👤" title="Perfil" subtitle="Tu objetivo y preferencias." />

      <div className="space-y-3 px-5 pt-2">
        {/* Objetivos */}
        <div className="rounded-xl2 border border-line bg-surface p-4">
          <h2 className="mb-3 text-sm font-bold text-ink">Tus respuestas</h2>
          <Row label="Quiero mejorar" value={profile.goal} />
          <Row label="Lo necesito en" value={profile.context} />
          <Row label="Mi problema mas comun" value={profile.pain} />
          <button
            onClick={redoOnboarding}
            className="mt-3 text-[13px] font-semibold text-brand"
          >
            Volver a responder
          </button>
        </div>

        {/* Tono preferido */}
        <div className="rounded-xl2 border border-line bg-surface p-4">
          <h2 className="mb-2 text-sm font-bold text-ink">Tono preferido</h2>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t}
                onClick={() => setTone(t)}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold capitalize transition ${
                  profile.tone === t
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-canvas text-ink-soft"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Privacidad */}
        <div className="rounded-xl2 border border-line bg-surface p-4">
          <h2 className="mb-1 text-sm font-bold text-ink">🔒 Privacidad</h2>
          <p className="text-[13px] leading-snug text-ink-soft">
            Tus grabaciones y transcripciones se guardan solo en este dispositivo (almacenamiento del
            navegador). Nunca se suben a ningun servidor. Puedes borrarlas cuando quieras.
          </p>
        </div>

        {/* Borrado de datos */}
        <div className="rounded-xl2 border border-bad/30 bg-surface p-4">
          <h2 className="mb-1 text-sm font-bold text-ink">Borrar mis grabaciones</h2>
          <p className="mb-3 text-[13px] text-ink-soft">
            {count} grabacion{count === 1 ? "" : "es"} guardada{count === 1 ? "" : "s"}.
          </p>
          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              disabled={count === 0}
              className="rounded-full border border-bad px-4 py-2 text-[13px] font-semibold text-bad disabled:opacity-40"
            >
              Borrar todo
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={wipeAttempts}
                className="flex-1 rounded-full bg-bad py-2 text-[13px] font-bold text-white"
              >
                Si, borrar todo
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="flex-1 rounded-full border border-line py-2 text-[13px] font-semibold text-ink-soft"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        <p className="px-1 pt-1 text-center text-[11px] text-ink-faint">
          ClearTalk · MVP. Practica deliberada con feedback. No es coaching profesional ni terapia.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center justify-between border-b border-line py-2 last:border-0">
      <span className="text-[13px] text-ink-faint">{label}</span>
      <span className="text-[13px] font-semibold text-ink">{value ?? "—"}</span>
    </div>
  );
}
