// Consent store for analytics: localStorage-backed and subscribable, so React
// can read it with useSyncExternalStore instead of mirroring it in state.
//
// Deliberately NOT a first-party cookie — that keeps the claim "the application
// sets no cookies of its own" literally true until Google's cookies are accepted.

export type ConsentDecision = "granted" | "denied";

export interface ConsentState {
  /** False until the stored choice has been read on the client. */
  ready: boolean;
  decision: ConsentDecision | null;
  dialogOpen: boolean;
}

const STORAGE_KEY = "cyberchecklist_consent";

interface StoredRecord {
  state: ConsentDecision;
  updatedAt: string;
}

const serverSnapshot: ConsentState = {
  ready: false,
  decision: null,
  dialogOpen: false,
};

// Cached and referentially stable: useSyncExternalStore re-renders whenever
// getSnapshot returns a new object, so it must only change on a real update.
let snapshot: ConsentState = serverSnapshot;
let initialized = false;
const listeners = new Set<() => void>();

function emit(next: ConsentState): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

function readStored(): ConsentDecision | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredRecord>;
    return parsed.state === "granted" || parsed.state === "denied"
      ? parsed.state
      : null;
  } catch {
    // Malformed JSON, or localStorage blocked (private browsing / disabled).
    return null;
  }
}

/**
 * Reads the stored choice once and opens the dialog if nobody has decided yet.
 * Returns the effective decision so GA can be initialised with it.
 */
export function initConsent(): ConsentDecision | null {
  if (typeof window === "undefined") return null;
  if (!initialized) {
    initialized = true;
    const decision = readStored();
    emit({ ready: true, decision, dialogOpen: decision === null });
  }
  return snapshot.decision;
}

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getConsentSnapshot(): ConsentState {
  return snapshot;
}

export function getConsentServerSnapshot(): ConsentState {
  return serverSnapshot;
}

export function persistConsent(decision: ConsentDecision): void {
  try {
    const record: StoredRecord = {
      state: decision,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage unavailable: the choice still applies to this page view.
  }
  emit({ ready: true, decision, dialogOpen: false });
}

/** Hides the dialog without recording a choice, so it returns on the next visit. */
export function closeConsentDialog(): void {
  if (!snapshot.dialogOpen) return;
  emit({ ...snapshot, dialogOpen: false });
}

/** Footer "Cookie preferences": reopens the dialog to change the choice. */
export function openConsentDialog(): void {
  emit({ ...snapshot, dialogOpen: true });
}
