"use client";

// Wrappers ligeros sobre MediaRecorder (audio) y Web Speech API (transcripcion).
// Ambos usan el microfono al mismo tiempo: grabamos el audio para reproducirlo
// y reconocemos el habla en vivo para el feedback.

export function speechSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  );
}

export function recorderSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(navigator?.mediaDevices?.getUserMedia) && typeof MediaRecorder !== "undefined";
}

type RecognitionHandlers = {
  onInterim?: (text: string) => void;
  onFinal?: (text: string) => void;
  onError?: (err: string) => void;
};

export interface ActiveSession {
  stop: () => Promise<{ audioUrl: string | null; audioDataUrl: string | null }>;
  cancel: () => void;
}

function getRecognition(): any {
  const Ctor =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "es-ES";
  rec.continuous = true;
  rec.interimResults = true;
  return rec;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Inicia grabacion + reconocimiento. Devuelve un control para detener.
export async function startSession(handlers: RecognitionHandlers): Promise<ActiveSession> {
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  const chunks: Blob[] = [];
  let recognition: any = null;
  let finalText = "";

  // 1) Audio
  if (recorderSupported()) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.start();
    } catch (e) {
      handlers.onError?.("No se pudo acceder al microfono.");
    }
  }

  // 2) Reconocimiento de voz
  if (speechSupported()) {
    recognition = getRecognition();
    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalText += res[0].transcript + " ";
        } else {
          interim += res[0].transcript;
        }
      }
      if (interim) handlers.onInterim?.(interim);
      if (finalText) handlers.onFinal?.(finalText.trim());
    };
    recognition.onerror = (e: any) => {
      if (e.error !== "no-speech" && e.error !== "aborted") {
        handlers.onError?.(`Reconocimiento: ${e.error}`);
      }
    };
    try {
      recognition.start();
    } catch {
      /* ya iniciado */
    }
  }

  const cleanup = () => {
    try {
      recognition?.stop();
    } catch {
      /* noop */
    }
    stream?.getTracks().forEach((t) => t.stop());
  };

  return {
    async stop() {
      const result = await new Promise<{ audioUrl: string | null; audioDataUrl: string | null }>(
        (resolve) => {
          if (recorder && recorder.state !== "inactive") {
            recorder.onstop = async () => {
              const blob = new Blob(chunks, { type: recorder?.mimeType || "audio/webm" });
              const audioUrl = URL.createObjectURL(blob);
              let audioDataUrl: string | null = null;
              try {
                // Solo guardamos clips cortos como dataURL (cuota de localStorage).
                if (blob.size < 1_200_000) {
                  audioDataUrl = await blobToDataUrl(blob);
                }
              } catch {
                audioDataUrl = null;
              }
              resolve({ audioUrl, audioDataUrl });
            };
            recorder.stop();
          } else {
            resolve({ audioUrl: null, audioDataUrl: null });
          }
        }
      );
      cleanup();
      return result;
    },
    cancel() {
      try {
        if (recorder && recorder.state !== "inactive") recorder.stop();
      } catch {
        /* noop */
      }
      cleanup();
    },
  };
}
