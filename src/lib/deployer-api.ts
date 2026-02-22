const DEPLOYER_BASE_URL = process.env.DEPLOYER_BASE_URL || "http://127.0.0.1:8787";

export async function deployerFetch<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${DEPLOYER_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  const text = await response.text();
  let payload: unknown = {};

  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `deployer request failed: ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}
