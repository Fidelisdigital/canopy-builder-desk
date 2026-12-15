import type { Dispatch, SetStateAction } from "react";
import type { ApiResponse } from "../../types/canopy";

interface ApiPlaygroundPageProps {
  playgroundMethod: "GET" | "POST";
  setPlaygroundMethod: Dispatch<SetStateAction<"GET" | "POST">>;
  playgroundPath: string;
  setPlaygroundPath: Dispatch<SetStateAction<string>>;
  playgroundBody: string;
  setPlaygroundBody: Dispatch<SetStateAction<string>>;
  playgroundLoading: boolean;
  playgroundError: string;
  playgroundResult: ApiResponse | null;
  onRun: () => void;
  onReset: () => void;
}

export function ApiPlaygroundPage({
  playgroundMethod,
  setPlaygroundMethod,
  playgroundPath,
  setPlaygroundPath,
  playgroundBody,
  setPlaygroundBody,
  playgroundLoading,
  playgroundError,
  playgroundResult,
  onRun,
  onReset,
}: ApiPlaygroundPageProps) {
  return (

            <section className="space-y-5">
              <div>
                <h3 className="text-2xl font-bold text-white">API Playground</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Send configurable read-only requests to your connected Canopy node.
                </p>
              </div>

              <div className="max-w-5xl space-y-4 rounded-xl border border-white/10 bg-[#0d1626] p-5 md:p-7">
                <div className="grid gap-3 sm:grid-cols-[130px_1fr]">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">Method</label>
                    <select
                      value={playgroundMethod}
                      onChange={(event) => setPlaygroundMethod(event.target.value as "GET" | "POST")}
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">Canopy RPC endpoint</label>
                    <input
                      value={playgroundPath}
                      onChange={(event) => setPlaygroundPath(event.target.value)}
                      placeholder="/v1/query/height"
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 font-mono text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">JSON request body</label>
                  <textarea
                    value={playgroundBody}
                    onChange={(event) => setPlaygroundBody(event.target.value)}
                    rows={7}
                    spellCheck={false}
                    className="w-full rounded-lg border border-white/10 bg-[#080d18] p-4 font-mono text-xs leading-6 text-blue-200 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onRun}
                    disabled={playgroundLoading}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                  >
                    {playgroundLoading ? "Sending request..." : "Send request"}
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    className="rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
                  >
                    Reset
                  </button>
                </div>

                <p className="text-xs leading-5 text-slate-500">
                  Only approved public read-only RPC endpoints are available.
                  Wallet signing, transaction submission and admin RPC operations are blocked.
                </p>
              </div>

              {playgroundError && (
                <div className="max-w-5xl rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                  <p className="font-semibold">Request failed</p>
                  <p className="mt-1">{playgroundError}</p>
                </div>
              )}

              {playgroundResult !== null && (
                <div className="max-w-5xl overflow-hidden rounded-xl border border-white/10 bg-[#0d1626]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <div>
                      <h4 className="text-sm font-semibold text-white">Response</h4>
                      <p className="mt-1 text-xs text-slate-400">
                        HTTP {playgroundResult.status ?? "Unknown"} · {playgroundResult.elapsedMs ?? "Unknown"} ms
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void navigator.clipboard.writeText(JSON.stringify(playgroundResult, null, 2))}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
                    >
                      Copy JSON
                    </button>
                  </div>
                  <pre className="max-h-[600px] overflow-auto p-5 text-xs leading-6 text-blue-200">
                    {JSON.stringify(playgroundResult, null, 2)}
                  </pre>
                </div>
              )}
            </section>

  );
}
