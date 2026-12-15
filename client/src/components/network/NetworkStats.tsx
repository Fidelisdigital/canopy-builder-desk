import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { StatCard } from "../shared/StatCard";

interface NetworkStat {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail: string;
}

interface NetworkStatsProps {
  stats: NetworkStat[];
}

export function NetworkStats({ stats }: NetworkStatsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.label}
          icon={stat.icon}
          label={stat.label}
          value={stat.value}
          detail={stat.detail}
        />
      ))}
    </section>
  );
}
