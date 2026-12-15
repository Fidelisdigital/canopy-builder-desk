import type { Dispatch, SetStateAction } from "react";
import {
  Blocks,
  CheckCircle2,
  Search,
  ShieldCheck,
} from "lucide-react";
import { InfoRow } from "../shared/InfoRow";
import { StatCard } from "../shared/StatCard";
import type { CanopyApp } from "../../types/apps";

interface AppsPageProps {
  canopyApps: CanopyApp[];
  filteredApps: CanopyApp[];
  selectedApp: CanopyApp | undefined;
  appSearch: string;
  setAppSearch: Dispatch<SetStateAction<string>>;
  appFilter: string;
  setAppFilter: Dispatch<SetStateAction<string>>;
  selectedAppId: string | null;
  setSelectedAppId: Dispatch<SetStateAction<string | null>>;
}

export function AppsPage({
  canopyApps,
  filteredApps,
  selectedApp,
  appSearch,
  setAppSearch,
  appFilter,
  setAppFilter,
  selectedAppId,
  setSelectedAppId,
}: AppsPageProps) {
  return (

            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">Canopy Apps</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Discover and inspect applications built on the Canopy network.
                  </p>
                </div>
                <span className="rounded-lg border border-white/10 bg-[#0d1626] px-3 py-2 text-xs text-slate-400">
                  {canopyApps.length} registered projects
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  icon={Blocks}
                  label="Registered apps"
                  value={String(canopyApps.length)}
                  detail="Projects in this directory"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Built projects"
                  value={String(canopyApps.filter(app => app.status === "Built").length)}
                  detail="Developer-reported builds"
                />
                <StatCard
                  icon={ShieldCheck}
                  label="Independently verified"
                  value="0"
                  detail="Deployment verification pending"
                />
              </div>

              <div className="flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search size={17} className="absolute left-3 top-3.5 text-slate-500" />
                  <input
                    value={appSearch}
                    onChange={(event) => setAppSearch(event.target.value)}
                    placeholder="Search applications, technologies or categories..."
                    className="w-full rounded-lg border border-white/10 bg-[#0d1626] py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
                <select
                  value={appFilter}
                  onChange={(event) => setAppFilter(event.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0d1626] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="All">All applications</option>
                  <option value="Built">Built projects</option>
                </select>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                {filteredApps.map((app) => (
                  <article
                    key={app.id}
                    className={`rounded-xl border bg-[#0d1626] p-5 transition ${
                      selectedAppId === app.id
                        ? "border-blue-500/50"
                        : "border-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                          <Blocks size={22} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{app.name}</h4>
                          <p className="mt-1 text-xs text-slate-500">{app.category}</p>
                        </div>
                      </div>
                      <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs text-blue-300">
                        {app.status}
                      </span>
                    </div>

                    <p className="mt-5 text-sm leading-6 text-slate-400">
                      {app.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {app.technology.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                      <span className="text-xs text-amber-300">
                        Deployment unverified
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedAppId(
                          selectedAppId === app.id ? null : app.id
                        )}
                        className="rounded-lg bg-blue-600/10 px-3 py-2 text-xs font-medium text-blue-400 hover:bg-blue-600/20"
                      >
                        {selectedAppId === app.id ? "Close inspector" : "Inspect application"}
                      </button>
                    </div>
                  </article>
                ))}

                {filteredApps.length === 0 && (
                  <div className="rounded-xl border border-white/10 bg-[#0d1626] p-8 text-center md:col-span-2">
                    <Search className="mx-auto mb-3 text-slate-500" size={24} />
                    <p className="text-sm text-slate-400">No applications match this search.</p>
                  </div>
                )}
              </div>

              {selectedApp && (
                <section className="space-y-4 rounded-xl border border-blue-500/20 bg-[#0d1626] p-5 md:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                        Application Inspector
                      </p>
                      <h4 className="mt-2 text-xl font-bold text-white">
                        {selectedApp.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedAppId(null)}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 hover:bg-white/5"
                    >
                      Close
                    </button>
                  </div>

                  <InfoRow label="Application ID" value={selectedApp.id} />
                  <InfoRow label="Category" value={selectedApp.category} />
                  <InfoRow label="Development status" value={selectedApp.status} />
                  <InfoRow label="Deployment information" value={selectedApp.deployment} />
                  <InfoRow label="Verification" value={selectedApp.verification} />
                  <InfoRow label="Purpose" value={selectedApp.purpose} />
                  <InfoRow label="Technology" value={selectedApp.technology.join(", ")} />

                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                    <p className="text-sm font-medium text-amber-300">
                      Verification required
                    </p>
                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      This directory entry is based on developer-provided project
                      information. A live deployment, network activity and
                      application ownership have not yet been independently
                      verified by Builder Desk.
                    </p>
                  </div>
                </section>
              )}

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
                <h4 className="text-sm font-semibold text-slate-300">
                  Directory development
                </h4>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  The next integration layer will connect application records
                  to verifiable Canopy network activity, developer information,
                  application links and deployment evidence.
                </p>
              </div>
            </section>

  );
}
