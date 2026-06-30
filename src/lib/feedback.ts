import { Analysis, DimensionKey, FeedbackItem, Metrics, Scenario, Status } from "./types";

// Motor de feedback heuristico.
// Se basa en la transcripcion + metricas simples (duracion, muletillas,
// ritmo, longitud de frases, cierre), tal como pide la mitigacion del
// Riesgo 2 del PRD. Es instantaneo y no requiere backend.

// Muletillas y rellenos comunes en espanol. Se buscan como palabras/expresiones.
const FILLERS = [
  "eh",
  "ehm",
  "em",
  "este",
  "esto",
  "o sea",
  "osea",
  "como que",
  "tipo",
  "digamos",
  "verdad",
  "no se",
  "mmm",
  "aja",
  "bueno",
  "pues",
  "nada",
  "la verdad",
  "en plan",
  "obviamente",
  "literalmente",
  "basicamente",
];

// Palabras vacias para no marcarlas como "repetidas".
const STOPWORDS = new Set([
  "el","la","los","las","un","una","unos","unas","de","del","a","al","y","o","u",
  "que","se","su","sus","mi","mis","tu","tus","me","te","le","lo","les","nos",
  "en","con","por","para","sin","sobre","entre","como","mas","pero","si","no",
  "es","son","fue","era","esta","este","esto","estoy","ser","estar","hay","ha",
  "muy","ya","yo","el","ella","ellos","cuando","porque","donde","also","y","e",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita acentos
    .trim();
}

function countFillers(raw: string): { count: number; found: string[] } {
  const norm = " " + normalize(raw).replace(/[.,;:!?¿¡]/g, " ").replace(/\s+/g, " ") + " ";
  const found: Record<string, number> = {};
  let total = 0;
  for (const filler of FILLERS) {
    const f = normalize(filler);
    // Coincidencia de palabra/expresion completa.
    const re = new RegExp(`(?:^|\\s)${f.replace(/ /g, "\\s+")}(?=\\s)`, "g");
    const matches = norm.match(re);
    if (matches && matches.length > 0) {
      found[filler] = matches.length;
      total += matches.length;
    }
  }
  const sorted = Object.entries(found)
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w);
  return { count: total, found: sorted };
}

function splitSentences(raw: string): string[] {
  return raw
    .split(/[.!?]+|\.{3}/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).filter(Boolean).length > 0);
}

function findRepeatedWord(raw: string): { word: string | null; count: number } {
  const words = normalize(raw)
    .replace(/[.,;:!?¿¡]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));
  const counts: Record<string, number> = {};
  for (const w of words) counts[w] = (counts[w] || 0) + 1;
  let word: string | null = null;
  let count = 0;
  for (const [w, c] of Object.entries(counts)) {
    if (c > count) {
      count = c;
      word = w;
    }
  }
  return count >= 3 ? { word, count } : { word: null, count };
}

export function computeMetrics(transcript: string, durationSec: number): Metrics {
  const cleanWords = transcript.split(/\s+/).filter(Boolean);
  const words = cleanWords.length;
  const minutes = Math.max(durationSec, 1) / 60;
  const wpm = Math.round(words / minutes);
  const { count: fillerCount, found } = countFillers(transcript);
  const sentences = splitSentences(transcript);
  const sentenceWordCounts = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const avgSentenceWords =
    sentenceWordCounts.length > 0
      ? Math.round(
          sentenceWordCounts.reduce((a, b) => a + b, 0) / sentenceWordCounts.length
        )
      : words;
  const longestSentenceWords = sentenceWordCounts.length ? Math.max(...sentenceWordCounts) : words;
  const repeated = findRepeatedWord(transcript);

  return {
    words,
    durationSec: Math.round(durationSec),
    wpm,
    fillerCount,
    fillerWords: found,
    sentenceCount: sentences.length,
    avgSentenceWords,
    longestSentenceWords,
    repeatedWord: repeated.word,
    repeatedCount: repeated.count,
  };
}

// Convierte un status en un puntaje base.
const STATUS_SCORE: Record<Status, number> = { ok: 100, warn: 65, bad: 35 };

const DIM_LABEL: Record<DimensionKey, string> = {
  claridad: "Claridad",
  estructura: "Estructura",
  brevedad: "Brevedad",
  ritmo: "Ritmo",
  muletillas: "Muletillas",
  tono: "Tono",
  cierre: "Cierre",
};

const LAST_WORD_WEAK = new Set([
  "y","o","que","pero","porque","entonces","asi","tambien","o sea","osea",
  "este","eh","pues","bueno","nada","como","si","no","tipo",
]);

function endsWeak(transcript: string): boolean {
  const norm = normalize(transcript).replace(/[.!?]+$/g, "").trim();
  if (!norm) return true;
  if (/[…]$|\.\.\.$/.test(transcript.trim())) return true;
  const lastWords = norm.split(/\s+/);
  const last = lastWords[lastWords.length - 1];
  return LAST_WORD_WEAK.has(last);
}

export function analyze(transcript: string, durationSec: number, scenario: Scenario): Analysis {
  const m = computeMetrics(transcript, durationSec);
  const items: FeedbackItem[] = [];
  const push = (dimension: DimensionKey, status: Status, message: string) =>
    items.push({ dimension, label: DIM_LABEL[dimension], status, message });

  const hasContent = m.words >= 3;

  // --- Brevedad / duracion ---
  if (!hasContent) {
    push("brevedad", "bad", "Casi no se capto audio. Acercate al microfono e intenta de nuevo.");
  } else if (m.durationSec > scenario.maxSec) {
    push(
      "brevedad",
      "warn",
      `Te extendiste (${m.durationSec}s). El objetivo era cerca de ${scenario.targetSec}s. Recorta el contexto de entrada y ve antes al punto.`
    );
  } else if (m.durationSec < scenario.minSec) {
    push(
      "brevedad",
      "warn",
      `Quedo muy corto (${m.durationSec}s). Agrega una razon o un detalle para que la idea aterrice.`
    );
  } else {
    push("brevedad", "ok", `Buena duracion (${m.durationSec}s), cerca del objetivo de ${scenario.targetSec}s.`);
  }

  // --- Ritmo (WPM) ---
  if (hasContent) {
    if (m.wpm > 175) {
      push("ritmo", "bad", `Hablas rapido (${m.wpm} palabras/min). Baja el ritmo y mete pausas; se te entendera mejor.`);
    } else if (m.wpm > 160) {
      push("ritmo", "warn", `Vas algo acelerado (${m.wpm} palabras/min). Una pausa por idea ayuda.`);
    } else if (m.wpm < 95) {
      push("ritmo", "warn", `Ritmo lento (${m.wpm} palabras/min). Esta bien para enfatizar, pero no pierdas energia.`);
    } else {
      push("ritmo", "ok", `Buen ritmo (${m.wpm} palabras/min), facil de seguir.`);
    }
  }

  // --- Muletillas ---
  if (hasContent) {
    if (m.fillerCount === 0) {
      push("muletillas", "ok", "Sin muletillas detectadas. Suena limpio.");
    } else if (m.fillerCount <= 2) {
      push("muletillas", "warn", `Pocas muletillas (${m.fillerCount}: ${m.fillerWords.slice(0, 3).join(", ")}). Casi limpio.`);
    } else {
      push(
        "muletillas",
        "bad",
        `Muchas muletillas (${m.fillerCount}: ${m.fillerWords.slice(0, 3).join(", ")}). Cambia el relleno por una pausa en silencio.`
      );
    }
  }

  // --- Estructura (longitud de frases) ---
  if (hasContent) {
    if (m.sentenceCount <= 1 && m.words > 25) {
      push("estructura", "bad", "Todo salio en una sola frase larga. Cortala en 2-3 ideas para que se siga mejor.");
    } else if (m.longestSentenceWords > 35) {
      push("estructura", "warn", `Hay una frase muy larga (${m.longestSentenceWords} palabras). Divide en ideas mas cortas.`);
    } else if (m.sentenceCount >= 2) {
      push("estructura", "ok", "Ideas separadas en frases. Buena estructura para seguirte.");
    } else {
      push("estructura", "warn", "Desarrolla un poco mas: una idea, una razon, un cierre.");
    }
  }

  // --- Claridad (repeticion) ---
  if (hasContent) {
    if (m.repeatedWord && m.repeatedCount >= 4) {
      push("claridad", "warn", `Repites mucho "${m.repeatedWord}" (${m.repeatedCount} veces). Varia o quita lo que no aporta.`);
    } else {
      push("claridad", "ok", "Se entiende la idea central.");
    }
  }

  // --- Cierre ---
  if (hasContent) {
    if (endsWeak(transcript)) {
      push("cierre", "warn", "El cierre queda abierto. Termina con una frase concreta que redondee la idea.");
    } else {
      push("cierre", "ok", "Cierras con una idea clara.");
    }
  }

  // --- Tono (proxy: combinacion de ritmo + muletillas + cierre) ---
  if (hasContent && scenario.focus.includes("tono")) {
    const nervous = m.wpm > 165 || m.fillerCount > 3;
    if (nervous) {
      push("tono", "warn", "Suena algo apurado. Ritmo mas calmado y pausas transmiten mas seguridad.");
    } else {
      push("tono", "ok", "Tono natural y tranquilo.");
    }
  }

  // --- Puntajes por dimension ---
  const scores: Partial<Record<DimensionKey, number>> = {};
  for (const it of items) {
    // Si hay varios items de la misma dimension, toma el menor (mas exigente).
    const prev = scores[it.dimension];
    const val = STATUS_SCORE[it.status];
    scores[it.dimension] = prev == null ? val : Math.min(prev, val);
  }

  // Overall ponderado hacia las dimensiones de foco del escenario.
  const dims = Object.keys(scores) as DimensionKey[];
  let weighted = 0;
  let weightTotal = 0;
  for (const d of dims) {
    const w = scenario.focus.includes(d) ? 2 : 1;
    weighted += (scores[d] as number) * w;
    weightTotal += w;
  }
  const overall = weightTotal ? Math.round(weighted / weightTotal) : 0;

  const bad = items.filter((i) => i.status === "bad").length;
  const warn = items.filter((i) => i.status === "warn").length;
  let summary: string;
  if (!hasContent) {
    summary = "No se capto bien tu respuesta. Intenta de nuevo en un lugar mas silencioso.";
  } else if (bad === 0 && warn === 0) {
    summary = "Muy claro. Suena ordenado, breve y con buen cierre.";
  } else if (bad === 0 && warn <= 2) {
    summary = "Vas bien. Hay un par de detalles para pulir en el segundo intento.";
  } else {
    summary = "Buen comienzo. Enfocate en uno o dos puntos abajo y repite.";
  }

  return { metrics: m, items, scores, overall, summary };
}

// Compara dos analisis para mostrar si el segundo intento mejoro.
export function compareAttempts(first: Analysis, second: Analysis): {
  improvedDims: DimensionKey[];
  overallDelta: number;
  better: boolean;
} {
  const improvedDims: DimensionKey[] = [];
  const dims = new Set([
    ...Object.keys(first.scores),
    ...Object.keys(second.scores),
  ]) as Set<DimensionKey>;
  for (const d of dims) {
    const a = first.scores[d] ?? 0;
    const b = second.scores[d] ?? 0;
    if (b - a >= 15) improvedDims.push(d);
  }
  const overallDelta = second.overall - first.overall;
  return { improvedDims, overallDelta, better: overallDelta > 0 || improvedDims.length > 0 };
}

export { DIM_LABEL };
