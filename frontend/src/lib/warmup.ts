import { api } from "./api";

let started = false;

/**
 * Only used on the login screen: the person is about to call the API anyway, so the
 * boot can overlap with typing their email. Nothing else pings the backend.
 */
export function warmUpBackend() {
  if (started || typeof window === "undefined") return;
  started = true;
  const base = api.defaults.baseURL;
  if (!base) return;
  fetch(`${base}/actuator/health`, { mode: "no-cors", cache: "no-store", keepalive: true }).catch(() => undefined);
}

/** Retry only when the server is waking up (no response, or a gateway error), never on real answers like 401. */
export async function withWakeRetry<T>(call: () => Promise<T>, onWaiting?: (attempt: number) => void): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await call();
    } catch (err: any) {
      lastError = err;
      const status = err?.response?.status;
      const waking = !err?.response || status === 502 || status === 503 || status === 504;
      if (!waking) throw err;
      onWaiting?.(attempt + 1);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw lastError;
}
