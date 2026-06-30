"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile, saveProfile } from "@/lib/storage";

const Q = [
  {
    key: "goal" as const,
    title: "Que quieres mejorar primero?",
    options: [
      "Hablar con mas claridad",
      "Ordenar mis ideas al hablar",
      "Small talk",
      "Presentarme mejor",
    ],
  },
  {
    key: "context" as const,
    title: "Donde lo necesitas mas?",
    options: ["Trabajo", "Negocio propio", "Networking", "Vida social", "Camara / contenido"],
  },
  {
    key: "pain" as const,
    title: "Que problema te pasa mas?",
    options: [
      "Hablo demasiado rapido",
      "Me extiendo demasiado",
      "No se como empezar",
      "Me quedo en blanco",
      "Uso muchas muletillas",
      "Sueno inseguro",
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<{ goal: string | null; context: string | null; pain: string | null }>({
    goal: null,
    context: null,
    pain: null,
  });

  const q = Q[step];

  const pick = (value: string) => {
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    if (step < Q.length - 1) {
      setTimeout(() => setStep((s) => s + 1), 180);
    } else {
      saveProfile({ ...getProfile(), ...next, onboarded: true });
      // Lleva a la primera practica directo (primer momento aha).
      setTimeout(() => router.replace("/?firstrun=1"), 200);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col px-6 pb-10 pt-10">
      <div className="mb-8">
        <div className="flex gap-1.5">
          {Q.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-brand" : "bg-line"}`}
            />
          ))}
        </div>
        {step === 0 && (
          <div className="mt-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">ClearTalk</h1>
            <p className="mt-1 text-[15px] text-ink-soft">
              Practica hablar mejor en 3 minutos al dia. Hablas, recibes feedback y mejoras en el
              segundo intento.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-ink-faint">
          Pregunta {step + 1} de {Q.length}
        </p>
        <h2 className="mt-1 text-[22px] font-bold leading-tight text-ink">{q.title}</h2>

        <div className="mt-5 space-y-2.5">
          {q.options.map((opt) => {
            const selected = answers[q.key] === opt;
            return (
              <button
                key={opt}
                onClick={() => pick(opt)}
                className={`w-full rounded-xl2 border p-4 text-left text-[15px] font-medium transition active:scale-[0.99] ${
                  selected
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-ink"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {step > 0 && (
        <button
          onClick={() => setStep((s) => s - 1)}
          className="mt-6 text-sm font-medium text-ink-faint"
        >
          ← Atras
        </button>
      )}
    </div>
  );
}
