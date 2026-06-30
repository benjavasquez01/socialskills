"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Scenario, Attempt, Analysis } from "@/lib/types";
import { analyze, compareAttempts, DIM_LABEL } from "@/lib/feedback";
import { startSession, ActiveSession, speechSupported, recorderSupported } from "@/lib/speech";
import { saveAttempt, updateAttempt, uid } from "@/lib/storage";
import { StatusPill, ScoreRing } from "./StatusDot";
import Link from "next/link";

type Phase = "intro" | "countdown" | "recording" | "review";

interface LocalAttempt {
  id: string;
  attemptNo: number;
  transcript: string;
  durationSec: number;
  audioUrl: string | null;
  analysis: Analysis;
}

export default function PracticeSession({ scenario }: { scenario: Scenario }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [attemptNo, setAttemptNo] = useState(1);
  const [interim, setInterim] = useState("");
  const [finalText, setFinalText] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [attempts, setAttempts] = useState<LocalAttempt[]>([]);
  const [current, setCurrent] = useState<LocalAttempt | null>(null);

  const sessionRef = useRef<ActiveSession | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTsRef = useRef<number>(0);
  const finalTextRef = useRef("");

  const supported = speechSupported() && recorderSupported();

  useEffect(() => {
    return () => {
      sessionRef.current?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Cuenta regresiva antes de grabar.
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) {
      void beginRecording();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, countdown]);

  const beginRecording = useCallback(async () => {
    setError(null);
    setInterim("");
    setFinalText("");
    finalTextRef.current = "";
    setElapsed(0);
    setPhase("recording");
    startTsRef.current = performance.now();

    timerRef.current = setInterval(() => {
      setElapsed((performance.now() - startTsRef.current) / 1000);
    }, 100);

    sessionRef.current = await startSession({
      onInterim: (t) => setInterim(t),
      onFinal: (t) => {
        finalTextRef.current = t;
        setFinalText(t);
      },
      onError: (e) => setError(e),
    });
  }, []);

  const startAttempt = () => {
    setCountdown(3);
    setPhase("countdown");
  };

  const stopRecording = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const duration = (performance.now() - startTsRef.current) / 1000;
    const result = await sessionRef.current?.stop();
    sessionRef.current = null;

    const transcript = (finalTextRef.current || interim).trim();
    const analysis = analyze(transcript, duration, scenario);

    const localAttempt: LocalAttempt = {
      id: uid(),
      attemptNo,
      transcript,
      durationSec: duration,
      audioUrl: result?.audioUrl ?? null,
      analysis,
    };

    // Persistir en historial.
    const stored: Attempt = {
      id: localAttempt.id,
      scenarioId: scenario.id,
      feature: scenario.feature,
      scenarioTitle: scenario.title,
      createdAt: Date.now(),
      attemptNo,
      transcript,
      durationSec: Math.round(duration),
      audio: result?.audioDataUrl ?? undefined,
      analysis,
      feltBetter: null,
      feedbackRating: null,
    };
    saveAttempt(stored);

    setCurrent(localAttempt);
    setAttempts((a) => [...a, localAttempt]);
    setPhase("review");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptNo, interim, scenario]);

  const secondAttempt = () => {
    setAttemptNo((n) => n + 1);
    startAttempt();
  };

  const firstAttempt = attempts.find((a) => a.attemptNo === 1) ?? null;
  const comparison =
    current && current.attemptNo >= 2 && firstAttempt
      ? compareAttempts(firstAttempt.analysis, current.analysis)
      : null;

  // ---------- Render ----------
  return (
    <div className="px-5 pb-28 pt-4">
      {/* Encabezado */}
      <Link href={backHref(scenario.feature)} className="mb-3 inline-flex items-center gap-1 text-sm text-ink-faint">
        ← Volver
      </Link>

      <div className="rounded-xl2 bg-brand p-5 text-white shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/70">
          {labelFor(scenario.feature)} · Intento {attemptNo}
        </p>
        <h1 className="mt-1 text-[17px] font-bold leading-tight">{scenario.title}</h1>
        <p className="mt-2 text-[15px] leading-snug text-white/95">{scenario.prompt}</p>
        {scenario.hint && phase === "intro" && (
          <p className="mt-3 rounded-lg bg-white/15 p-2.5 text-[13px] leading-snug">
            💡 {scenario.hint}
          </p>
        )}
      </div>

      {!supported && (
        <p className="mt-4 rounded-lg bg-warn/10 p-3 text-[13px] text-warn">
          Tu navegador no soporta grabacion + transcripcion. Usa Chrome o Edge en escritorio o Android
          para la experiencia completa.
        </p>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-bad/10 p-3 text-[13px] text-bad">{error}</p>
      )}

      {/* INTRO */}
      {phase === "intro" && (
        <div className="mt-8 flex flex-col items-center">
          <button
            onClick={startAttempt}
            disabled={!supported}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-brand text-4xl text-white shadow-lg transition active:scale-95 disabled:opacity-40"
            aria-label="Empezar a grabar"
          >
            🎙️
          </button>
          <p className="mt-4 text-sm font-medium text-ink-soft">Toca para grabar tu respuesta</p>
          <p className="text-xs text-ink-faint">Objetivo: ~{scenario.targetSec}s</p>
        </div>
      )}

      {/* COUNTDOWN */}
      {phase === "countdown" && (
        <div className="mt-12 flex flex-col items-center">
          <div className="text-6xl font-bold text-brand">{countdown === 0 ? "¡Ya!" : countdown}</div>
          <p className="mt-3 text-sm text-ink-faint">Preparate...</p>
        </div>
      )}

      {/* RECORDING */}
      {phase === "recording" && (
        <div className="mt-8 flex flex-col items-center">
          <div className="relative flex h-28 w-28 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-bad/40 animate-pulsering" />
            <span className="absolute inset-2 rounded-full bg-bad/30 animate-pulsering [animation-delay:0.5s]" />
            <button
              onClick={stopRecording}
              className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-bad text-white shadow-lg active:scale-95"
              aria-label="Detener"
            >
              <span className="h-7 w-7 rounded bg-white" />
            </button>
          </div>
          <div className="mt-5 font-mono text-2xl font-bold tabular-nums text-ink">
            {formatTime(elapsed)}
          </div>
          <DurationBar elapsed={elapsed} scenario={scenario} />

          <div className="mt-5 min-h-[88px] w-full rounded-xl border border-line bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Transcribiendo en vivo
            </p>
            <p className="mt-1 text-[15px] leading-snug text-ink">
              {finalText}{" "}
              <span className="text-ink-faint">{interim}</span>
              {!finalText && !interim && (
                <span className="text-ink-faint">Empieza a hablar...</span>
              )}
            </p>
          </div>
          <button
            onClick={stopRecording}
            className="mt-4 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white"
          >
            Terminar y ver feedback
          </button>
        </div>
      )}

      {/* REVIEW */}
      {phase === "review" && current && (
        <ReviewView
          attempt={current}
          scenario={scenario}
          comparison={comparison}
          onSecondAttempt={secondAttempt}
        />
      )}
    </div>
  );
}

function ReviewView({
  attempt,
  scenario,
  comparison,
  onSecondAttempt,
}: {
  attempt: LocalAttempt;
  scenario: Scenario;
  comparison: ReturnType<typeof compareAttempts> | null;
  onSecondAttempt: () => void;
}) {
  const { analysis, transcript, audioUrl } = attempt;
  const [rating, setRating] = useState<Attempt["feedbackRating"]>(null);
  const [feltBetter, setFeltBetter] = useState<boolean | null>(null);

  const setRatingPersist = (r: NonNullable<Attempt["feedbackRating"]>) => {
    setRating(r);
    updateAttempt(attempt.id, { feedbackRating: r });
  };
  const setFeltPersist = (b: boolean) => {
    setFeltBetter(b);
    updateAttempt(attempt.id, { feltBetter: b });
  };

  return (
    <div className="mt-5 animate-slideup">
      {/* Comparacion (intento 2+) */}
      {comparison && (
        <div
          className={`mb-4 rounded-xl2 p-4 ${
            comparison.better ? "bg-ok/10" : "bg-warn/10"
          }`}
        >
          <p className={`text-sm font-bold ${comparison.better ? "text-ok" : "text-warn"}`}>
            {comparison.better ? "🎉 Tu segundo intento sono mejor" : "Sigue puliendo"}
          </p>
          <p className="mt-1 text-[13px] text-ink-soft">
            {comparison.overallDelta >= 0 ? "+" : ""}
            {comparison.overallDelta} pts en general
            {comparison.improvedDims.length > 0 &&
              `. Mejoraste en: ${comparison.improvedDims.map((d) => DIM_LABEL[d]).join(", ")}.`}
          </p>
        </div>
      )}

      {/* Puntaje + resumen */}
      <div className="flex items-center gap-4 rounded-xl2 bg-surface p-4 shadow-sm">
        <ScoreRing value={analysis.overall} />
        <div className="flex-1">
          <p className="text-[15px] font-semibold leading-snug text-ink">{analysis.summary}</p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-faint">
            <span>{analysis.metrics.durationSec}s</span>
            <span>{analysis.metrics.wpm} pal/min</span>
            <span>{analysis.metrics.fillerCount} muletillas</span>
            <span>{analysis.metrics.words} palabras</span>
          </div>
        </div>
      </div>

      {/* Audio */}
      {audioUrl && (
        <div className="mt-3 rounded-xl border border-line bg-surface p-3">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
            Tu grabacion
          </p>
          <audio controls src={audioUrl} className="w-full" />
        </div>
      )}

      {/* Feedback por dimension */}
      <div className="mt-4">
        <h2 className="mb-2 text-sm font-bold text-ink">Feedback</h2>
        <div className="space-y-2">
          {analysis.items.map((item, i) => (
            <div key={i} className="rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-ink">{item.label}</span>
                <StatusPill status={item.status} />
              </div>
              <p className="mt-1 text-[13px] leading-snug text-ink-soft">{item.message}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Transcripcion */}
      {transcript && (
        <details className="mt-3 rounded-xl border border-line bg-surface p-3">
          <summary className="cursor-pointer text-[13px] font-semibold text-ink">
            Ver tu transcripcion
          </summary>
          <p className="mt-2 text-[13px] italic leading-snug text-ink-soft">"{transcript}"</p>
        </details>
      )}

      {/* Modelo hablable */}
      <div className="mt-4 rounded-xl2 bg-brand-soft p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-dark">
          Version modelo · lee en voz alta
        </p>
        <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink">"{scenario.model}"</p>
      </div>

      {/* Micro-regla */}
      <div className="mt-3 rounded-xl border border-dashed border-brand/40 bg-surface p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Micro-regla del dia
        </p>
        <p className="mt-1 text-[14px] font-semibold text-ink">📌 {scenario.rule}</p>
      </div>

      {/* CTA segundo intento */}
      <button
        onClick={onSecondAttempt}
        className="mt-5 w-full rounded-full bg-brand py-3.5 text-[15px] font-bold text-white shadow active:scale-[0.99]"
      >
        🔁 Intentar de nuevo
      </button>

      {/* Encuestas: feltBetter (solo intento 2+) y rating */}
      {comparison && (
        <div className="mt-4 rounded-xl border border-line bg-surface p-3">
          <p className="text-[13px] font-medium text-ink">Tu segundo intento sono mejor?</p>
          <div className="mt-2 flex gap-2">
            <SurveyBtn active={feltBetter === true} onClick={() => setFeltPersist(true)}>
              Si
            </SurveyBtn>
            <SurveyBtn active={feltBetter === false} onClick={() => setFeltPersist(false)}>
              No
            </SurveyBtn>
          </div>
        </div>
      )}

      <div className="mt-3 rounded-xl border border-line bg-surface p-3">
        <p className="text-[13px] font-medium text-ink">Este feedback te sirvio?</p>
        <div className="mt-2 flex gap-2">
          <SurveyBtn active={rating === "generico"} onClick={() => setRatingPersist("generico")}>
            Generico
          </SurveyBtn>
          <SurveyBtn active={rating === "util"} onClick={() => setRatingPersist("util")}>
            Util
          </SurveyBtn>
          <SurveyBtn active={rating === "muy_util"} onClick={() => setRatingPersist("muy_util")}>
            Muy util
          </SurveyBtn>
        </div>
      </div>

      <Link
        href={backHref(scenario.feature)}
        className="mt-4 block text-center text-sm font-medium text-ink-faint"
      >
        Terminar practica
      </Link>
    </div>
  );
}

function SurveyBtn({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-full border px-3 py-2 text-[13px] font-semibold transition ${
        active ? "border-brand bg-brand text-white" : "border-line bg-canvas text-ink-soft"
      }`}
    >
      {children}
    </button>
  );
}

function DurationBar({ elapsed, scenario }: { elapsed: number; scenario: Scenario }) {
  const pct = Math.min((elapsed / scenario.maxSec) * 100, 100);
  const inRange = elapsed >= scenario.minSec && elapsed <= scenario.maxSec;
  const over = elapsed > scenario.maxSec;
  return (
    <div className="mt-3 w-full">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
        <div
          className={`h-full transition-all ${over ? "bg-bad" : inRange ? "bg-ok" : "bg-brand"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-ink-faint">
        <span>min {scenario.minSec}s</span>
        <span>meta {scenario.targetSec}s</span>
        <span>max {scenario.maxSec}s</span>
      </div>
    </div>
  );
}

function formatTime(sec: number): string {
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function labelFor(f: Scenario["feature"]): string {
  return {
    simulador: "Simulador oral",
    articulacion: "Articulacion",
    estructura: "Estructura",
    smalltalk: "Small talk",
  }[f];
}

function backHref(f: Scenario["feature"]): string {
  return {
    simulador: "/practice",
    articulacion: "/articulation",
    estructura: "/structure",
    smalltalk: "/smalltalk",
  }[f];
}
