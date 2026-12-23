"use client";

import { useSyncExternalStore } from "react";
import type { Answers } from "@/lib/assessment";

/*
  What the assessment remembers, so that going back never costs an answer.

  - The step is part of the browser's history. Back, or the back gesture on a phone, goes one step back
    instead of leaving the page.
  - The answers stay in this tab until they are sent, so a reload or a look at another page does not lose
    them. The consent tick is never stored: it has to be given each time.
*/

export type Draft = { answers: Answers; email: string; name: string };
export type Place = { step: number; editing: boolean };

const STORE = "gn-labs-assessment";
const BLANK: Draft = { answers: {}, email: "", name: "" };
const START = "0";

let draft: Draft | null = null;
let moved = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

function onPop() {
  moved = true;
  tell();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("popstate", onPop);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("popstate", onPop);
  };
}

export function readDraft(): Draft {
  if (draft) return draft;
  try {
    draft = { ...BLANK, ...JSON.parse(sessionStorage.getItem(STORE) ?? "{}") } as Draft;
  } catch {
    draft = BLANK;
  }
  return draft;
}

/** Keeps the draft, or with null throws it away. */
export function saveDraft(next: Draft | null) {
  draft = next ?? BLANK;
  try {
    if (next) sessionStorage.setItem(STORE, JSON.stringify(next));
    else sessionStorage.removeItem(STORE);
  } catch {
    // Storage is off or full: the draft still lasts as long as the page.
  }
  tell();
}

// "3", or "3 edit" when that step was opened with "Change" on the review.
const readEntry = () => String(window.history.state?.assessment ?? START);

function toPlace(entry: string): Place {
  const [step, mode] = entry.split(" ");
  return { step: Number(step), editing: mode === "edit" };
}

export const readPlace = () => toPlace(readEntry());
/** False until the visitor has gone from one step to another. */
export const hasMoved = () => moved;

export function goTo(step: number, editing = false) {
  moved = true;
  window.history.pushState({ ...window.history.state, assessment: editing ? `${step} edit` : `${step}` }, "");
  tell();
}

export function goBack() {
  const from = readEntry();
  // A link to a section of the page adds an entry on the same step. Go past it.
  window.addEventListener("popstate", () => readEntry() === from && goBack(), { once: true });
  window.history.back();
}

export function useAssessmentMemory(): { draft: Draft; place: Place } {
  const draft = useSyncExternalStore(subscribe, readDraft, () => BLANK);
  const entry = useSyncExternalStore(subscribe, readEntry, () => START);
  return { draft, place: toPlace(entry) };
}
