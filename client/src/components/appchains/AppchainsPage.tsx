import { useEffect, useState } from "react";
import { Activity, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { request } from "../../api/canopyApi";

type Appchain = {
  id: string;
  name: string;
  adapter: string;
  chainId: string;
  networkId: string;
  nodeRpcUrl: string;
  pluginRpcUrl: string;
  capabilities: string[];
};

type Probe = {
  reachable: boolean;
  httpStatus: number | null;
  responseTimeMs: number;
  status: string;
  data?: unknown;
  error?: string;
};

type MonitorResult = {
  appchain: { id: string; name: string; adapter: string; chainId: string; networkId: string };
  status: "online" | "partial" | "offline";
  node: { status: string; version?: Probe; height?: Probe };
  plugin: { status: string; adapter: string; checks: Record<string, Probe> };
  checkedAt: string;
};

const emptyForm = {
  name: "",
  adapter: "generic",
  chainId: "",
  networkId: "",
  nodeRpcUrl: "http://127.0.0.1:50002",
  pluginRpcUrl: "http://127.0.0.1:50010",
  capabilities: "",
};

function statusClass(status?: string) {
  if (status === "online") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  if (status === "partial") return "bg-amber-500/10 text-amber-400 border-amber-500/30";
  if (status === "offline") return "bg-red-500/10 text-red-400 border-red-500/30";
  return "bg-slate-500/10 text-slate-400 border-slate-500/30";
}

function probeLabel(probe?: Probe) {
  if (!probe) return "Not checked";
  if (probe.reachable) return `HTTP ${probe.httpStatus ?? "response"} · ${probe.responseTimeMs} ms`;
  return probe.error || "Unreachable";
}

export function AppchainsPage() {
  const [appchains, setAppchains] = useState<Appchain[]>([]);
  const [monitors, setMonitors] = useState<Record<string, MonitorResult>>({});
  const [loading, setLoading] = useState(true);
  const [monitoringId, setMonitoringId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadAppchains() {
    setError("");
    try {
      const result = await request("/appchains");
      const data = result.data as unknown as Appchain[] | undefined;
      setAppchains(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load appchains.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    request("/appchains")
      .then((result) => {
        if (!active) return;
        const data = result.data as unknown as Appchain[] | undefined;
        setAppchains(Array.isArray(data) ? data : []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load appchains.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function monitorAppchain(id: string) {
    setMonitoringId(id);
    setError("");
    try {
      const result = await request(`/appchains/${encodeURIComponent(id)}/monitor`);
      const payload = result.data as unknown as MonitorResult | undefined;
      if (!payload) throw new Error("Monitoring returned no data.");
      setMonitors((current) => ({ ...current, [id]: payload }));
      setNotice(`Monitoring updated for ${payload.appchain?.name || "appchain"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Monitoring request failed.");
    } finally {
      setMonitoringId(null);
    }
  }

  async function registerAppchain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await request("/appchains", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          capabilities: form.capabilities.split(",").map((item) => item.trim()).filter(Boolean),
        }),
      });
      setForm(emptyForm);
      setShowForm(false);
      setNotice("Appchain registered successfully.");
      await loadAppchains();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register appchain.");
    } finally {
      setSaving(false);
    }
  }

  async function removeAppchain(id: string) {
    if (!window.confirm("Remove this appchain registration?")) return;
    try {
      await request(`/appchains/${encodeURIComponent(id)}`, { method: "DELETE" });
      setAppchains((current) => current.filter((item) => item.id !== id));
      setMonitors((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      setNotice("Appchain registration removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove appchain.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Appchains</h1>
          <p className="mt-1 text-sm text-slate-400">Register and monitor multiple Canopy appchains from one workspace.</p>
        </div>
        <button onClick={() => setShowForm((value) => !value)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">
          {showForm ? <X size={16} /> : <Plus size={16} />}{showForm ? "Close" : "Register appchain"}
        </button>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}
      {notice && <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-300">{notice}</div>}

      {showForm && (
        <form onSubmit={registerAppchain} className="grid gap-3 rounded-xl border border-slate-700 bg-slate-900/60 p-4 md:grid-cols-2">
          <input required placeholder="Appchain name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <select value={form.adapter} onChange={(e) => setForm({ ...form, adapter: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white">
            <option value="generic">Generic adapter</option>
            <option value="agentshield">AgentShield adapter</option>
          </select>
          <input required placeholder="Chain ID" value={form.chainId} onChange={(e) => setForm({ ...form, chainId: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <input required placeholder="Network ID" value={form.networkId} onChange={(e) => setForm({ ...form, networkId: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <input required type="url" placeholder="Node RPC URL" value={form.nodeRpcUrl} onChange={(e) => setForm({ ...form, nodeRpcUrl: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <input required type="url" placeholder="Plugin RPC URL" value={form.pluginRpcUrl} onChange={(e) => setForm({ ...form, pluginRpcUrl: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
          <input placeholder="Capabilities, comma-separated" value={form.capabilities} onChange={(e) => setForm({ ...form, capabilities: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white md:col-span-2" />
          <div className="md:col-span-2">
            <button disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? "Registering…" : "Save appchain"}</button>
          </div>
        </form>
      )}

      {loading ? <p className="text-sm text-slate-400">Loading registered appchains…</p> : appchains.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
          <Activity className="mx-auto mb-3 text-slate-500" size={28} />
          <p className="font-medium text-white">No appchains registered</p>
          <p className="mt-1 text-sm text-slate-400">Register a node and plugin endpoint to start monitoring.</p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {appchains.map((appchain) => {
            const monitor = monitors[appchain.id];
            return (
              <section key={appchain.id} className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-white">{appchain.name}</h2>
                    <p className="mt-1 text-xs text-slate-400">{appchain.adapter} adapter · Chain {appchain.chainId} · Network {appchain.networkId}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-xs capitalize ${statusClass(monitor?.status)}`}>{monitor?.status || "not checked"}</span>
                </div>
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="break-all"><span className="text-slate-300">Node:</span> {appchain.nodeRpcUrl}</p>
                  <p className="break-all"><span className="text-slate-300">Plugin:</span> {appchain.pluginRpcUrl}</p>
                </div>
                {monitor && (
                  <div className="grid gap-3 rounded-lg bg-slate-950/70 p-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">Node health</p>
                      <p className="mt-1 text-sm capitalize text-white">{monitor.node.status}</p>
                      <p className="mt-1 text-xs text-slate-400">Version: {probeLabel(monitor.node.version)}</p>
                      <p className="text-xs text-slate-400">Height: {probeLabel(monitor.node.height)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Plugin health</p>
                      <p className="mt-1 text-sm capitalize text-white">{monitor.plugin.status}</p>
                      <p className="mt-1 text-xs text-slate-400">Adapter: {monitor.plugin.adapter}</p>
                      {Object.entries(monitor.plugin.checks || {}).map(([name, probe]) => (
                        <p key={name} className="text-xs text-slate-400">{name}: {probeLabel(probe)}</p>
                      ))}
                      {monitor.plugin.adapter === "agentshield" && (
                        <div className="mt-3 space-y-2 sm:col-span-2">
                          <p className="text-xs font-medium text-slate-300">AgentShield live query data</p>
                          {Object.entries(monitor.plugin.checks || {}).map(([name, probe]) => (
                            <details key={`data-${name}`} className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                              <summary className="cursor-pointer text-xs text-slate-300">{name} response</summary>
                              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs text-slate-400">
                                {(JSON.stringify(probe.data, null, 2) || "No response data returned.").slice(0, 5000)}
                              </pre>
                            </details>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 sm:col-span-2">Last checked: {new Date(monitor.checkedAt).toLocaleString()}</p>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={() => monitorAppchain(appchain.id)} disabled={monitoringId === appchain.id} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50">
                    <RefreshCw size={14} className={monitoringId === appchain.id ? "animate-spin" : ""} />
                    {monitoringId === appchain.id ? "Checking…" : monitor ? "Refresh monitoring" : "Monitor now"}
                  </button>
                  <button onClick={() => removeAppchain(appchain.id)} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-red-500/50 hover:text-red-300">
                    <Trash2 size={14} />Remove
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
