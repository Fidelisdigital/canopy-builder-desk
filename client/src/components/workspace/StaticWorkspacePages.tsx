import { Code2, Puzzle } from "lucide-react";
import type { CanopyApp } from "../../types/apps";

interface StaticWorkspacePagesProps {
  page: string;
  canopyApps: CanopyApp[];
  onOpenPluginDiagnostics: () => void;
}

export function StaticWorkspacePages({
  page,
  canopyApps,
  onOpenPluginDiagnostics,
}: StaticWorkspacePagesProps) {
  if (page === "Application Studio") {
    return (
      <section className="space-y-5">
        <h3 className="text-2xl font-bold text-white">Application Studio</h3>
        <p className="text-sm text-slate-400">Your Canopy application development workspace.</p>
        {canopyApps.map(app => (
          <div key={app.id} className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-semibold text-white">{app.name}</h4>
              <span className="text-xs text-blue-300">{app.status}</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">{app.description}</p>
            <p className="mt-3 text-xs text-slate-500">Technology: {app.technology.join(" · ")}</p>
          </div>
        ))}
        <div className="rounded-xl border border-dashed border-white/15 p-5">
          <h4 className="font-semibold text-white">Project scaffolding</h4>
          <p className="mt-2 text-sm text-slate-400">Automated project generation and deployment are not connected yet.</p>
        </div>
      </section>
    );
  }

  if (page === "Plugin Workbench") {
    return (
      <section className="space-y-5">
        <h3 className="text-2xl font-bold text-white">Plugin Workbench</h3>
        <p className="text-sm text-slate-400">Develop and manage Canopy plugin integrations.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
            <Puzzle className="mb-3 text-blue-400" />
            <h4 className="font-semibold text-white">Go plugins</h4>
            <p className="mt-2 text-sm text-slate-400">Custom transaction types and native plugin integration.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
            <Code2 className="mb-3 text-blue-400" />
            <h4 className="font-semibold text-white">TypeScript plugins</h4>
            <p className="mt-2 text-sm text-slate-400">Application integrations and plugin services.</p>
          </div>
        </div>
        <button
          onClick={onOpenPluginDiagnostics}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
        >
          Open Plugin Diagnostics
        </button>
      </section>
    );
  }

  if (page === "Faucet") {
    return (
      <section className="rounded-xl border border-white/10 bg-[#0d1626] p-6">
        <h3 className="text-2xl font-bold text-white">Canopy Faucet</h3>
        <p className="mt-3 text-sm text-slate-400">Faucet distribution is not configured in this Builder Desk instance. No tokens can be requested from this page yet.</p>
      </section>
    );
  }

  if (page === "Start") {
    return (
      <section className="rounded-xl border border-white/10 bg-[#0d1626] p-6">
        <h3 className="text-2xl font-bold text-white">Get started with Canopy</h3>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-slate-300">
          <li>Connect and verify your Canopy node.</li>
          <li>Explore blocks and network activity.</li>
          <li>Inspect transactions using Fix a Tx.</li>
          <li>Review wallet balances before preparing transactions.</li>
          <li>Use API Playground for read-only RPC queries.</li>
          <li>Review plugin health before deploying integrations.</li>
        </ol>
      </section>
    );
  }

  if (page === "Changes") {
    return (
      <section className="rounded-xl border border-white/10 bg-[#0d1626] p-6">
        <h3 className="text-2xl font-bold text-white">Changes</h3>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm text-slate-300">
          <li>Network Explorer and block inspection.</li>
          <li>Transaction lookup and failure diagnostics.</li>
          <li>Wallet account loading and balance lookup.</li>
          <li>Transaction preparation, signing and separate broadcast.</li>
          <li>Plugin diagnostics and read-only API Playground.</li>
          <li>Application and plugin workspace interfaces.</li>
        </ul>
      </section>
    );
  }

  return null;
}
