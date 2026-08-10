import * as SentryNode from '@sentry/node';

export function initSentry() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;
  if ((SentryNode as any)._initialized) return;
  SentryNode.init({ dsn, tracesSampleRate: 0.1 });
  (SentryNode as any)._initialized = true;
}

export function captureException(e: any) {
  try { SentryNode.captureException(e); } catch {}
}
