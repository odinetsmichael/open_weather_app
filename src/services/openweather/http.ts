import type { ApiError } from "./types";

const _apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY as string | undefined;

export const API_KEY: string = _apiKey ?? "";

function assertApiKey(): void {
  if (!API_KEY) {
    throw makeApiError(
      "validation",
      "VITE_OPENWEATHER_API_KEY is not set. Add it to your .env file.",
      0,
      "openweather",
    );
  }
}

function makeApiError(
  kind: ApiError["kind"],
  message: string,
  status: number,
  source: ApiError["source"],
): ApiError {
  return { code: "API_ERROR", kind, message, status, source };
}

export async function apiFetch<T>(
  url: string,
  source: ApiError["source"],
  signal?: AbortSignal,
): Promise<T> {
  assertApiKey();
  let response: Response;

  try {
    response = await fetch(url, signal ? { signal } : undefined);
  } catch (err) {
    throw makeApiError(
      "network",
      err instanceof Error ? err.message : "Network error",
      0,
      source,
    );
  }

  if (!response.ok) {
    let message: string;
    if (response.status === 401) {
      message = "Unauthorised — check your OpenWeatherMap API key";
    } else if (response.status === 429) {
      message = "Rate limit exceeded — too many requests";
    } else {
      message = `HTTP error ${response.status}`;
    }
    throw makeApiError("http", message, response.status, source);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw makeApiError("json_parse", "Invalid JSON", 0, source);
  }
}
