import type { CanopyBlock } from "../../types/canopy";

interface LatestBlocksTableProps {
  blocks: CanopyBlock[];
  loading: boolean;
  onInspectBlock: (blockHeight: number) => void;
}

export function LatestBlocksTable({
  blocks,
  loading,
  onInspectBlock,
}: LatestBlocksTableProps) {
  return (
    <section className="rounded-xl border border-white/10 bg-[#0d1626]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h3 className="font-semibold text-white">Latest blocks</h3>
          <p className="mt-1 text-xs text-slate-500">
            Most recent blocks returned by the node.
          </p>
        </div>
        <span className="text-xs text-slate-500">Latest 10 requested</span>
      </div>

      {loading && blocks.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">Loading blocks...</p>
      ) : blocks.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">
          No block records available. Connect to a running Canopy node to
          populate this table.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr className="border-b border-white/5">
                <th className="px-5 py-3">Height</th>
                <th className="px-5 py-3">Transactions</th>
                <th className="px-5 py-3">Block hash</th>
              </tr>
            </thead>
            <tbody>
              {blocks.map((block, index) => {
                const header = block.blockHeader || block.header || {};
                const blockHeight = header.height ?? block.height ?? "N/A";
                const hash = header.hash ?? block.hash ?? "Not provided";
                const txs = block.transactions;

                return (
                  <tr
                    key={`${blockHeight}-${index}`}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => onInspectBlock(Number(blockHeight))}
                        className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
                      >
                        {String(blockHeight)}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {header.totalTxs ??
                        (Array.isArray(txs) ? txs.length : "Not provided")}
                    </td>
                    <td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-slate-500">
                      {String(hash)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
