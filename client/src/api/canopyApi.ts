import type { ApiResponse } from "../types/canopy";

const API = "http://127.0.0.1:8081/api";

export async function request(path: string, options?: RequestInit): Promise<ApiResponse> {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });

  const result = await response.json();

  if (!response.ok || result.ok === false) {
    const message =
      response.status === 404 || result.status === 404
        ? "Transaction not found. This does not prove that the transaction failed."
        : result.error || `Request failed: ${response.status}`;
    throw new Error(message);
  }

  return result;
}
