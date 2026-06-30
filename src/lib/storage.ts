"use client";

import { Attempt, Profile } from "./types";

const PROFILE_KEY = "cleartalk.profile";
const ATTEMPTS_KEY = "cleartalk.attempts";

const DEFAULT_PROFILE: Profile = {
  goal: null,
  context: null,
  pain: null,
  tone: "natural",
  onboarded: false,
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ---------- Profile ----------
export function getProfile(): Profile {
  return read<Profile>(PROFILE_KEY, DEFAULT_PROFILE);
}

export function saveProfile(profile: Profile): void {
  write(PROFILE_KEY, profile);
}

// ---------- Attempts ----------
export function getAttempts(): Attempt[] {
  return read<Attempt[]>(ATTEMPTS_KEY, []).sort((a, b) => b.createdAt - a.createdAt);
}

// Guarda un intento. Si la cuota se excede (por el audio), reintenta sin audio.
export function saveAttempt(attempt: Attempt): void {
  const all = read<Attempt[]>(ATTEMPTS_KEY, []);
  all.push(attempt);
  if (!write(ATTEMPTS_KEY, all)) {
    // Probablemente cuota excedida: reintenta sin guardar audios.
    const slim = all.map((a) => ({ ...a, audio: undefined }));
    write(ATTEMPTS_KEY, slim);
  }
}

export function updateAttempt(id: string, patch: Partial<Attempt>): void {
  const all = read<Attempt[]>(ATTEMPTS_KEY, []);
  const idx = all.findIndex((a) => a.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...patch };
    write(ATTEMPTS_KEY, all);
  }
}

export function deleteAttempt(id: string): void {
  const all = read<Attempt[]>(ATTEMPTS_KEY, []).filter((a) => a.id !== id);
  write(ATTEMPTS_KEY, all);
}

export function deleteAllAttempts(): void {
  write(ATTEMPTS_KEY, []);
}

export function attemptsForScenario(scenarioId: string): Attempt[] {
  return getAttempts().filter((a) => a.scenarioId === scenarioId);
}

// id unico simple sin depender de Date.now en multiples llamadas.
export function uid(): string {
  return (
    Math.random().toString(36).slice(2, 10) +
    Math.random().toString(36).slice(2, 6)
  );
}
