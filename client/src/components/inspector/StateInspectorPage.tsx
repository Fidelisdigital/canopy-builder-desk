import type { FormEvent } from "react";
import {
  Activity,
  Clock3,
  Database,
  Network,
  Server,
} from "lucide-react";
import { StatCard } from "../shared/StatCard";
import type { CanopyRecord } from "../../types/canopy";

interface StateInspectorPageProps {
  height: number | null;
  nodeVersion: string;
  nodeOnline: boolean;
  inspectorAddress: string;
  setInspectorAddress: (value: string) => void;
  inspectAccount: () => Promise<void>;
  inspectorLoading: boolean;
  inspectorError: string;
  inspectorAccount: CanopyRecord | null;
  formatDisplayValue: (value: unknown) => string;
  onOpenApiPlayground: () => void;
}

export function StateInspectorPage({
  height,
  nodeVersion,
  nodeOnline,
  inspectorAddress,
  setInspectorAddress,
  inspectAccount,
  inspectorLoading,
  inspectorError,
  inspectorAccount,
  formatDisplayValue,
  onOpenApiPlayground,
}: StateInspectorPageProps) {
  return (

            <section className="space-y-5">
              <h3 className="text-2xl font-bold text-white">State Inspector</h3>
              <p className="text-sm text-slate-400">Read-only inspection of Canopy network and account state.</p>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon={Activity} label="Block height" value={height ?? "Unavailable"} detail="Latest observed height" />
                <StatCard icon={Server} label="Node version" value={nodeVersion} detail="Connected node" />
                <StatCard icon={Network} label="Connection" value={nodeOnline ? "Online" : "Offline"} detail="RPC health" />
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
                <h4 className="font-semibold text-white">Account state lookup</h4>
                <p className="mt-2 text-sm text-slate-400">Query the connected Canopy node using a public account address. This operation is read-only.</p>

                <form className="mt-4 space-y-3" onSubmit={(event: FormEvent<HTMLFormElement>) => {
                  event.preventDefault();
                  void inspectAccount();
                }}>
                  <label className="block text-sm text-slate-300">Canopy account address</label>
                  <input
                    value={inspectorAddress}
                    onChange={(event) => setInspectorAddress(event.target.value)}
                    placeholder="40-character hexadecimal address"
                    maxLength={40}
                    className="w-full rounded-lg border border-white/10 bg-[#080f1c] px-4 py-3 font-mono text-sm text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={inspectorLoading}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {inspectorLoading ? "Inspecting..." : "Inspect account"}
                  </button>
                </form>

                {inspectorError && (
                  <p className="mt-4 text-sm text-red-400">{inspectorError}</p>
                )}

                {inspectorAccount && (
                  <div className="mt-5 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <StatCard
                        icon={Database}
                        label="Account balance"
                        value={formatDisplayValue(inspectorAccount.amount ?? inspectorAccount.Amount)}
                        detail="Amount reported by node"
                      />
                      <StatCard
                        icon={Activity}
                        label="Total balance"
                        value={formatDisplayValue(inspectorAccount.totalAmount ?? inspectorAccount.TotalAmount)}
                        detail="Total amount reported"
                      />
                      <StatCard
                        icon={Clock3}
                        label="Account nonce"
                        value={formatDisplayValue(inspectorAccount.nonce ?? inspectorAccount.Nonce)}
                        detail="Account sequence"
                      />
                    </div>

                    <div>
                      <h5 className="mb-2 text-sm font-semibold text-white">Raw account response</h5>
                      <pre className="overflow-x-auto rounded-lg border border-white/10 bg-[#080f1c] p-4 text-xs leading-6 text-blue-200">{JSON.stringify(inspectorAccount, null, 2)}</pre>
                    </div>
                  </div>
                )}
              </div>

              <button onClick={onOpenApiPlayground} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300">
                Open API Playground
              </button>
            </section>

  );
}
