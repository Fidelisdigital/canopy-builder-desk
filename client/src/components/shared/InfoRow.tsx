interface InfoRowProps {
  label: string;
  value: unknown;
}

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="max-w-full break-all font-mono text-xs text-slate-300 sm:max-w-[65%] sm:text-right">
        {String(value)}
      </span>
    </div>
  );
}
