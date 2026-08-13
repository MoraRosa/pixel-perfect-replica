/**
 * Transport primitive for the backend HTTP API.
 *
 * The client knows nothing about the host application, the hosting
 * vendor, or the auth provider: it receives a base URL and forwards
 * credentials so cookie-based sessions work unchanged if the auth
 * adapter is swapped.
 */

export type ApiClientConfig = {
  baseUrl: string;
  fetchImpl?: typeof fetch;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
};

function buildUrl(
  baseUrl: string,
  path: string,
  query?: RequestOptions["query"],
): string {
  const trimmed = baseUrl.replace(/\/$/, "");
  const url = new URL(`${trimmed}${path}`, "http://placeholder.invalid");
  const isAbsolute = /^https?:\/\//.test(trimmed);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined) continue;
      url.searchParams.set(key, String(value));
    }
  }
  return isAbsolute ? url.toString() : `${url.pathname}${url.search}`;
}

export async function request<T>(
  config: ApiClientConfig,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const doFetch = config.fetchImpl ?? fetch;
  const response = await doFetch(buildUrl(config.baseUrl, path, options.query), {
    method: options.method ?? "GET",
    credentials: "include",
    headers: options.body === undefined ? {} : { "content-type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal ?? null,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { message?: unknown; error?: unknown };
    if (typeof payload.message === "string") return payload.message;
    if (typeof payload.error === "string") return payload.error;
  } catch {
    // fall through to the status text below
  }
  return response.statusText || `Request failed with status ${response.status}`;
}
