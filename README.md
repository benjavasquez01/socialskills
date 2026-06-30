# ClearTalk

Entrenador diario de comunicacion oral. Implementacion del MVP descrito en [PRD.md](PRD.md):
hablas, recibes feedback especifico y mejoras en el segundo intento.

## Stack

- **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS** — mobile-first.
- **Grabacion**: `MediaRecorder` (audio para reproducir tu intento).
- **Transcripcion**: Web Speech API en `es-ES` (sin backend ni API keys).
- **Feedback**: motor heuristico local basado en la transcripcion + metricas simples
  (duracion, muletillas, ritmo/WPM, longitud de frases, repeticion, cierre). Es instantaneo,
  tal como pide la mitigacion del Riesgo 2 del PRD.
- **Almacenamiento**: `localStorage` (privado en el dispositivo, borrado simple — RF8 / Riesgo 1).

## Correr en local

```bash
npm install
npm run dev
# abre http://localhost:3000
```

> **Importante:** la transcripcion en vivo usa la Web Speech API, soportada en
> **Chrome / Edge** (escritorio y Android). En navegadores sin soporte, la grabacion
> de audio funciona pero la app avisa que no puede transcribir.

## Que cubre del PRD

| Feature PRD | Pantalla |
| --- | --- |
| Onboarding (3 preguntas, < 2 min) | `/onboarding` |
| Home + Daily Speaking Drill | `/` |
| Feature 1: Simulador oral | `/practice` |
| Feature 2: Articulacion y claridad | `/articulation` |
| Feature 3: Estructura oral (marcos) | `/structure` |
| Feature 4: Small talk guiado | `/smalltalk` |
| Historial + progreso por dimension | `/history` |
| Perfil + privacidad + borrado | `/profile` |

Cada sesion de practica implementa el flujo completo del PRD: situacion → grabacion con
temporizador y transcripcion en vivo → feedback por dimension (claridad, estructura, brevedad,
ritmo, muletillas, tono, cierre) → version modelo hablable → micro-regla del dia → segundo
intento con comparacion ("tu segundo intento sono mejor?") → rating del feedback.

## Estructura

```
src/
  app/                 # rutas (App Router)
  components/          # PracticeSession (loop central), nav, listas, UI
  lib/
    scenarios.ts       # catalogo de escenarios y marcos
    feedback.ts        # motor de feedback heuristico
    speech.ts          # MediaRecorder + Web Speech API
    storage.ts         # persistencia en localStorage
    types.ts
```

## Fuera del MVP (segun PRD seccion 17)

Certificados, comunidad, feed, cursos largos, gamificacion avanzada, analisis de voz en tiempo
real / prosodia. El motor de feedback esta aislado en `lib/feedback.ts` para poder reemplazarlo
luego por un modelo (p. ej. la API de Claude) sin tocar la UI.
