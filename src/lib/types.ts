// Tipos centrales de ClearTalk

export type FeatureKey = "simulador" | "articulacion" | "estructura" | "smalltalk";

export type DimensionKey =
  | "claridad"
  | "estructura"
  | "brevedad"
  | "ritmo"
  | "muletillas"
  | "tono"
  | "cierre";

export type Status = "ok" | "warn" | "bad";

export interface FeedbackItem {
  dimension: DimensionKey;
  label: string;
  status: Status;
  message: string;
}

export interface Metrics {
  words: number;
  durationSec: number;
  wpm: number;
  fillerCount: number;
  fillerWords: string[];
  sentenceCount: number;
  avgSentenceWords: number;
  longestSentenceWords: number;
  repeatedWord: string | null;
  repeatedCount: number;
}

export interface Analysis {
  metrics: Metrics;
  items: FeedbackItem[];
  // Puntaje 0-100 por dimension, para progreso e historial.
  scores: Partial<Record<DimensionKey, number>>;
  overall: number;
  summary: string;
}

export interface Scenario {
  id: string;
  feature: FeatureKey;
  title: string;
  prompt: string; // La situacion que se le presenta al usuario.
  hint?: string; // Guia corta opcional antes de grabar.
  targetSec: number; // Duracion objetivo.
  minSec: number;
  maxSec: number;
  model: string; // Version modelo hablable.
  rule: string; // Micro-regla del dia.
  // Dimensiones que este ejercicio enfatiza al puntuar.
  focus: DimensionKey[];
}

export interface Framework {
  id: string;
  name: string;
  steps: string[];
  example: string;
}

export interface Attempt {
  id: string;
  scenarioId: string;
  feature: FeatureKey;
  scenarioTitle: string;
  createdAt: number;
  attemptNo: number; // 1 = primer intento, 2 = segundo, etc.
  transcript: string;
  durationSec: number;
  audio?: string; // dataURL (opcional, puede omitirse por cuota)
  analysis: Analysis;
  // Respuesta del usuario a "tu segundo intento sono mejor?"
  feltBetter?: boolean | null;
  // Rating del feedback dado por el usuario.
  feedbackRating?: "generico" | "util" | "muy_util" | null;
}

export interface Profile {
  goal: string | null; // que quiere mejorar
  context: string | null; // donde lo necesita
  pain: string | null; // que problema le pasa mas
  tone?: string;
  onboarded: boolean;
}
