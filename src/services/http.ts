export class HttpRequestError extends Error {
  readonly status?: number;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    options?: { status?: number; isTimeout?: boolean },
  ) {
    super(message);
    this.name = 'HttpRequestError';
    this.status = options?.status;
    this.isTimeout = options?.isTimeout ?? false;
  }
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs: number = 8000,
  externalSignal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new HttpRequestError(`Error HTTP ${response.status}`, {
        status: response.status,
      });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof HttpRequestError) {
      throw error;
    }

    if (timedOut) {
      throw new HttpRequestError('Tiempo de espera agotado', {
        isTimeout: true,
      });
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    throw new HttpRequestError('No se pudo conectar con el servidor');
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
