import {
  CheckCircle2,
  CircleAlert,
  Puzzle,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { InfoRow } from "../shared/InfoRow";
import type { PluginDiagnostics, CanopyRecord, WalletAccount } from "../../types/canopy";

interface PluginDiagnosticsPageProps {
  diagnostics: PluginDiagnostics | null;
  loading: boolean;
  error: string | null;
  onRunDiagnostics: () => void;
}

export function PluginDiagnosticsPage({
  diagnostics,
  loading,
  error,
  onRunDiagnostics,
}: PluginDiagnosticsPageProps) {
  const pluginDiagnostics = diagnostics;
  const pluginDiagnosticsLoading = loading;
  const pluginDiagnosticsError = error;

  return (

            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">Plugin Diagnostics</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Check connectivity to a Canopy plugin's independent RPC service.
                  </p>
                </div>
                <button
                  onClick={onRunDiagnostics}
                  disabled={pluginDiagnosticsLoading}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <RefreshCw size={16} className={pluginDiagnosticsLoading ? "animate-spin" : ""} />
                  {pluginDiagnosticsLoading ? "Checking..." : "Run diagnostics"}
                </button>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                    <Puzzle size={22} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Plugin RPC service</h4>
                    <p className="text-xs text-slate-500">
                      Default endpoint: http://127.0.0.1:50010
                    </p>
                  </div>
                </div>

                {pluginDiagnosticsError && (
                  <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                    {pluginDiagnosticsError}
                  </div>
                )}

                {!pluginDiagnostics && !pluginDiagnosticsError && (
                  <p className="mt-5 text-sm text-slate-500">
                    Run diagnostics to test the plugin RPC connection.
                  </p>
                )}

                {pluginDiagnostics && (
                  <div className="mt-5 space-y-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        pluginDiagnostics.reachable
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {pluginDiagnostics.reachable ? "RPC reachable" : "RPC unreachable"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {pluginDiagnostics.configuredUrl}
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {(pluginDiagnostics.checks ?? []).map((check: CanopyRecord) => (
                        <div key={check.path} className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm text-white">{check.path}</span>
                            {check.reachable
                              ? <CheckCircle2 size={17} className="text-emerald-400" />
                              : <XCircle size={17} className="text-red-400" />
                            }
                          </div>
                          <p className="mt-3 text-xs text-slate-400">{check.status}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            HTTP: {check.httpStatus ?? "No response"} · {check.responseTimeMs} ms
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-white/10 p-4">
                      <h4 className="mb-3 text-sm font-semibold text-white">Runtime evidence</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(pluginDiagnostics.evidence || []).map((item: WalletAccount) => (
                          <div key={item.name} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm text-slate-300">{item.name}</span>
                              {item.verified
                                ? <CheckCircle2 size={16} className="text-emerald-400" />
                                : <CircleAlert size={16} className="text-amber-400" />
                              }
                            </div>
                            <p className="mt-2 text-xs leading-5 text-slate-500">{item.status}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 border-t border-white/10 pt-3">
                        <InfoRow label="Plugin processes detected" value={pluginDiagnostics.processCount ?? 0} />
                        <InfoRow label="Plugin log readable" value={pluginDiagnostics.logReadable ? "Yes" : "No"} />
                        <InfoRow
                          label="Last checked"
                          value={
                            pluginDiagnostics.checkedAt
                              ? new Date(pluginDiagnostics.checkedAt).toLocaleString()
                              : "Not available"
                          }
                        />
                      </div>
                    </div>

                    <p className="text-xs leading-5 text-slate-500">
                      These checks read the local process table and plugin log. They do not submit
                      transactions or execute DeliverTx. An unobserved callback means there is no
                      evidence of it in the available log, not necessarily that it is broken.
                    </p>
                  </div>
                )}
              </div>
            </section>

  );
}
