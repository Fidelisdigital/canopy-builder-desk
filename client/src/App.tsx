import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity, Blocks, CheckCircle2, CircleAlert, Clock3,
  Code2, Database, FileSearch,
  LayoutDashboard, Network, RefreshCw, Search, Server,
  ShieldCheck, XCircle, Puzzle, ArrowLeftRight
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { request } from "./api/canopyApi";
import type {
  ApiResponse,
  CanopyBlock,
  CanopyEvent,
  CanopyRecord,
  CanopyTransaction,
  PluginDiagnostics,
  WalletAccount,
  WalletBalance,
} from "./types/canopy";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail: string;
}

function formatByteField(value: unknown): string {
  if (
    Array.isArray(value) &&
    value.every((item) => Number.isInteger(item) && item >= 0 && item <= 255)
  ) {
    return value.length
      ? "0x" + value.map((byte: number) => byte.toString(16).padStart(2, "0")).join("")
      : "Not provided";
  }

  return typeof value === "string" && value.trim()
    ? value
    : "Not provided";
}

function formatDisplayValue(value: unknown): string {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  return "Not returned";
}


const canopyApps = [
  {
    id: "heirguard",
    name: "HeirGuard",
    category: "DeFi & Security",
    description: "A trustless digital will protocol built on Canopy, using custom transaction types and the Go plugin.",
    technology: ["Canopy", "Go", "Custom transactions"],
    status: "Built",
    deployment: "Deployment reported by developer. URL not recorded here.",
    verification: "Not independently verified",
    purpose: "Digital inheritance and controlled transfer of assets.",
  },
  {
    id: "proof-of-help",
    name: "Proof of Help Network",
    category: "SocialFi",
    description: "A SocialFi question-and-answer and reputation platform built with the Canopy TypeScript plugin.",
    technology: ["Canopy", "TypeScript", "SocialFi"],
    status: "Built",
    deployment: "Deployment reported by developer. URL not recorded here.",
    verification: "Not independently verified",
    purpose: "Community knowledge sharing and reputation.",
  },
] as const;

function App() {
  const [page, setPage] = useState("Network");
  const [height, setHeight] = useState<number | null>(null);
  const [nodeVersion, setNodeVersion] = useState("Checking...");
  const [blocks, setBlocks] = useState<CanopyBlock[]>([]);
  const [nodeOnline, setNodeOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [rpcLatency, setRpcLatency] = useState<number | null>(null);
  const [networkError, setNetworkError] = useState("");
  const [selectedBlock, setSelectedBlock] = useState<CanopyBlock | null>(null);
  const [selectedBlockLoading, setSelectedBlockLoading] = useState(false);
  const [selectedBlockError, setSelectedBlockError] = useState("");
  const [blockTransactions, setBlockTransactions] = useState<CanopyTransaction[]>([]);
  const [blockTxPage, setBlockTxPage] = useState(1);
  const [blockTxTotalPages, setBlockTxTotalPages] = useState(1);
  const [blockTxTotalCount, setBlockTxTotalCount] = useState(0);
  const [blockTxLoading, setBlockTxLoading] = useState(false);
  const [blockTxError, setBlockTxError] = useState("");

  const [txHash, setTxHash] = useState("");
  const [txResult, setTxResult] = useState<CanopyRecord | null>(null);
  const [txError, setTxError] = useState("");
  const [txLoading, setTxLoading] = useState(false);

  const [failedTxs, setFailedTxs] = useState<CanopyTransaction[]>([]);
  const [failedTxLoading, setFailedTxLoading] = useState(false);
  const [failedTxError, setFailedTxError] = useState("");
  const [failedTxLoaded, setFailedTxLoaded] = useState(false);

  const [playgroundResult, setPlaygroundResult] = useState<ApiResponse | null>(null);
  const [playgroundError, setPlaygroundError] = useState("");
  const [playgroundLoading, setPlaygroundLoading] = useState(false);
  const [playgroundPath, setPlaygroundPath] = useState("/v1/query/height");
  const [playgroundMethod, setPlaygroundMethod] = useState<"GET" | "POST">("POST");
  const [playgroundBody, setPlaygroundBody] = useState("{}");


  const [appSearch, setAppSearch] = useState("");
  const [appFilter, setAppFilter] = useState("All");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const [pluginDiagnostics, setPluginDiagnostics] = useState<PluginDiagnostics | null>(null);
  const [pluginDiagnosticsLoading, setPluginDiagnosticsLoading] = useState(false);
  const [pluginDiagnosticsError, setPluginDiagnosticsError] = useState("");
  const [walletBalance, setWalletBalance] = useState<WalletBalance | null>(null);
  const [walletBalanceLoading, setWalletBalanceLoading] = useState(false);
  const [walletBalanceError, setWalletBalanceError] = useState("");
  const [walletAccounts, setWalletAccounts] = useState<WalletAccount[]>([]);
  const [walletLoading, setWalletLoading] = useState(false);
  const [walletError, setWalletError] = useState("");
  const [walletFee, setWalletFee] = useState("");
  const [walletNickname, setWalletNickname] = useState("");
  const [walletPassword, setWalletPassword] = useState("");
  const [walletRecipient, setWalletRecipient] = useState("");
  const [walletAmount, setWalletAmount] = useState("");
  const [walletMemo, setWalletMemo] = useState("");
  const [walletPreparing, setWalletPreparing] = useState(false);
  const [walletPrepared, setWalletPrepared] = useState<CanopyRecord | null>(null);
  const [walletSubmitLoading, setWalletSubmitLoading] = useState(false);
  const [walletSubmitResult, setWalletSubmitResult] = useState<CanopyRecord | null>(null);
  const [walletSubmitError, setWalletSubmitError] = useState("");

  const [inspectorAddress, setInspectorAddress] = useState("");
  const [inspectorAccount, setInspectorAccount] = useState<CanopyRecord | null>(null);
  const [inspectorLoading, setInspectorLoading] = useState(false);
  const [inspectorError, setInspectorError] = useState("");



  const loadNetwork = useCallback(async () => {
    setLoading(true);
    setNetworkError("");

    try {
      const latencyStarted = performance.now();
      const heightRequest = request("/network/height").finally(() => {
        setRpcLatency(Math.round(performance.now() - latencyStarted));
      });

      const [heightResponse, blocksResponse, versionResponse] = await Promise.all([
        heightRequest,
        request("/network/blocks", {
          method: "POST",
          body: JSON.stringify({ pageNumber: 1, perPage: 10 }),
        }),
        request("/network/version").catch(() => null),
      ]);

      const currentHeight = Number(heightResponse.data?.height);
      setHeight(Number.isFinite(currentHeight) ? currentHeight : null);

      const results = blocksResponse.data?.results;
      setBlocks(Array.isArray(results) ? results : []);

      const version = versionResponse?.data;
      const versionValue =
        version !== null &&
        typeof version === "object" &&
        !Array.isArray(version)
          ? version.version
          : version;
      const versionLabel = formatDisplayValue(versionValue);
      setNodeVersion(
        versionLabel === "Not returned"
          ? "Version unavailable"
          : versionLabel
      );

      setNodeOnline(true);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      setNodeOnline(false);
      setNetworkError(
        error instanceof Error ? error.message : "Unable to connect to Canopy"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => void loadNetwork(), 0);
    const timer = window.setInterval(() => void loadNetwork(), 15000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, [loadNetwork]);

  const loadWalletData = useCallback(async () => {
    setWalletLoading(true);
    setWalletError("");

    try {
      const [accountsResponse, feeResponse] = await Promise.all([
        request("/wallet/accounts"),
        request("/wallet/fee-params", { method: "POST", body: "{}" }),
      ]);

      const rawAccounts = accountsResponse.data;
      let records: WalletAccount[] = [];

      if (Array.isArray(rawAccounts)) {
        records = rawAccounts;
      } else if (Array.isArray(rawAccounts?.nicknames)) {
        records = rawAccounts.nicknames;
      } else if (Array.isArray(rawAccounts?.accounts)) {
        records = rawAccounts.accounts;
      } else if (Array.isArray(rawAccounts?.results)) {
        records = rawAccounts.results;
      } else if (rawAccounts && typeof rawAccounts === "object") {
        records = Object.entries(rawAccounts).map(([address, account]) => {
          const accountRecord: CanopyRecord =
            account !== null &&
            typeof account === "object" &&
            !Array.isArray(account)
              ? account as CanopyRecord
              : {};

          const nickname =
            accountRecord.nickname ?? accountRecord.Nickname;

          return {
            ...accountRecord,
            address:
              typeof accountRecord.address === "string"
                ? accountRecord.address
                : address,
            nickname:
              typeof nickname === "string" ? nickname : "",
          };
        });
      }

      const normalized = records
        .map((item: WalletAccount) =>
          typeof item === "string" ? { nickname: item } : item
        )
        .filter((item: WalletAccount) =>
          String(item?.nickname ?? item?.Nickname ?? "").trim()
        );

      setWalletAccounts(normalized);

      if (!walletNickname && normalized.length) {
        setWalletNickname(
          String(normalized[0].nickname ?? normalized[0].Nickname ?? "")
        );
      }

      const feeData = feeResponse.data;
      const sendFee =
        feeData?.sendFee ??
        feeData?.SendFee ??
        feeData?.params?.sendFee ??
        feeData?.params?.SendFee ??
        feeData?.feeParams?.sendFee;

      if (sendFee !== undefined && sendFee !== null) {
        setWalletFee(String(sendFee));
      }
    } catch (error) {
      setWalletError(
        error instanceof Error ? error.message : "Unable to load wallet data."
      );
    } finally {
      setWalletLoading(false);
    }
  }, [walletNickname]);

  const loadWalletBalance = useCallback(async () => {
    const account = walletAccounts.find((item: WalletAccount) =>
      String(item.nickname ?? item.Nickname ?? "") === walletNickname
    );

    const address = String(account?.address ?? account?.Address ?? "");

    setWalletBalance(null);
    setWalletBalanceError("");

    if (!address) return;

    setWalletBalanceLoading(true);

    try {
      const response = await request("/wallet/balance", {
        method: "POST",
        body: JSON.stringify({ address }),
      });

      setWalletBalance(
        response.data ? response.data as WalletBalance : null
      );
    } catch (error) {
      setWalletBalanceError(
        error instanceof Error ? error.message : "Unable to retrieve account balance."
      );
    } finally {
      setWalletBalanceLoading(false);
    }
  }, [walletAccounts, walletNickname]);


  useEffect(() => {
    if (page === "Transaction Workbench") {
      void Promise.resolve().then(loadWalletData);
    }
  }, [page, loadWalletData]);

  useEffect(() => {
    if (
      page === "Transaction Workbench" &&
      walletNickname &&
      walletAccounts.length
    ) {
      void Promise.resolve().then(loadWalletBalance);
    }
  }, [page, walletNickname, walletAccounts, loadWalletBalance]);




  async function loadBlockTransactions(blockHeight: number, pageNumber: number) {
    setBlockTxLoading(true);
    setBlockTxError("");

    try {
      const response = await request(
        `/network/block/${blockHeight}/transactions`,
        {
          method: "POST",
          body: JSON.stringify({ pageNumber, perPage: 50 }),
        }
      );

      const result = response.data;
      setBlockTransactions(
        Array.isArray(result?.results) ? result.results : []
      );
      setBlockTxPage(Number(result?.pageNumber ?? pageNumber));
      setBlockTxTotalPages(Math.max(1, Number(result?.totalPages ?? 1)));
      setBlockTxTotalCount(Number(result?.totalCount ?? 0));
    } catch (error) {
      setBlockTransactions([]);
      setBlockTxError(
        error instanceof Error
          ? error.message
          : "Unable to retrieve block transactions."
      );
    } finally {
      setBlockTxLoading(false);
    }
  }

  async function inspectBlock(blockHeight: number) {
    if (!Number.isSafeInteger(blockHeight) || blockHeight < 1) return;

    setSelectedBlock(null);
    setSelectedBlockError("");
    setBlockTransactions([]);
    setBlockTxPage(1);
    setBlockTxTotalPages(1);
    setBlockTxTotalCount(0);
    setBlockTxError("");
    setSelectedBlockLoading(true);

    try {
      const response = await request(`/network/block/${blockHeight}`);
      setSelectedBlock(
        response.data ? response.data as CanopyBlock : null
      );
      await loadBlockTransactions(blockHeight, 1);
    } catch (error) {
      setSelectedBlockError(
        error instanceof Error ? error.message : "Unable to retrieve block details."
      );
    } finally {
      setSelectedBlockLoading(false);
    }
  }

  async function inspectTransaction(event: React.FormEvent) {
    event.preventDefault();
    setTxResult(null);
    setTxError("");

    const hash = txHash.trim();

    if (!/^[0-9a-fA-F]{2,128}$/.test(hash)) {
      setTxError("Enter a valid hexadecimal transaction hash.");
      return;
    }

    setTxLoading(true);

    try {
      const response = await request(
        `/transactions/${encodeURIComponent(hash)}`
      );
      setTxResult(response.data ?? null);
    } catch (error) {
      setTxError(
        error instanceof Error ? error.message : "Transaction lookup failed."
      );
    } finally {
      setTxLoading(false);
    }
  }

  async function loadFailedTransactions() {
    setFailedTxLoading(true);
    setFailedTxError("");

    try {
      const response = await request("/transactions/failed", {
        method: "POST",
        body: JSON.stringify({ pageNumber: 1, perPage: 50 }),
      });

      const data = response.data;
      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : Array.isArray(data?.transactions)
            ? data.transactions
            : [];

      setFailedTxs(records);
      setFailedTxLoaded(true);
    } catch (error) {
      setFailedTxs([]);
      setFailedTxError(
        error instanceof Error
          ? error.message
          : "Unable to retrieve failed transactions."
      );
    } finally {
      setFailedTxLoading(false);
    }
  }

  async function runPlaygroundQuery() {
    setPlaygroundLoading(true);
    setPlaygroundError("");
    setPlaygroundResult(null);

    let parsedBody: unknown;

    try {
      parsedBody = JSON.parse(playgroundBody || "{}");
    } catch {
      setPlaygroundError("Invalid JSON request body.");
      setPlaygroundLoading(false);
      return;
    }

    if (
      parsedBody === null ||
      typeof parsedBody !== "object" ||
      Array.isArray(parsedBody)
    ) {
      setPlaygroundError("The JSON request body must be an object.");
      setPlaygroundLoading(false);
      return;
    }

    try {
      const response = await request("/playground/request", {
        method: "POST",
        body: JSON.stringify({
          method: playgroundMethod,
          path: playgroundPath,
          body: parsedBody,
        }),
      });

      setPlaygroundResult(response);
    } catch (error) {
      setPlaygroundError(
        error instanceof Error ? error.message : "API request failed."
      );
    } finally {
      setPlaygroundLoading(false);
    }
  }

  async function runPluginDiagnostics() {
    setPluginDiagnosticsLoading(true);
    setPluginDiagnosticsError("");

    try {
      const response = await request("/plugins/diagnostics");
      setPluginDiagnostics(
        response.data ? response.data as PluginDiagnostics : null
      );
    } catch (error) {
      setPluginDiagnosticsError(
        error instanceof Error ? error.message : "Plugin diagnostics failed."
      );
    } finally {
      setPluginDiagnosticsLoading(false);
    }
  }


  async function inspectAccount() {
    const address = inspectorAddress.trim();

    setInspectorAccount(null);
    setInspectorError("");

    if (!/^[0-9a-fA-F]{40}$/.test(address)) {
      setInspectorError("Enter a valid 40-character Canopy address.");
      return;
    }

    setInspectorLoading(true);

    try {
      const response = await request("/wallet/balance", {
        method: "POST",
        body: JSON.stringify({ address }),
      });

      setInspectorAccount(response.data ?? null);
    } catch (error) {
      setInspectorError(
        error instanceof Error ? error.message : "Unable to inspect account."
      );
    } finally {
      setInspectorLoading(false);
    }
  }

  async function prepareWalletTransaction(event: React.FormEvent) {
    event.preventDefault();
    setWalletPrepared(null);
    setWalletSubmitResult(null);
    setWalletSubmitError("");
    setWalletError("");

    const amount = Number(walletAmount);
    const fee = Number(walletFee);

    if (!walletNickname) {
      setWalletError("Select a wallet account.");
      return;
    }

    if (!walletRecipient.trim()) {
      setWalletError("Enter the recipient Canopy address.");
      return;
    }

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setWalletError("Amount must be a positive whole number in uCNPY.");
      return;
    }

    if (!Number.isSafeInteger(fee) || fee < 0) {
      setWalletError("Fee must be a non-negative whole number in uCNPY.");
      return;
    }

    if (!/^[0-9a-fA-F]{40}$/.test(walletRecipient.trim())) {
      setWalletError("Enter a valid 40-character Canopy address.");
      return;
    }

    if (!walletBalance || !Number.isSafeInteger(Number(walletBalance.amount))) {
      setWalletError("Account balance unavailable. Refresh the balance first.");
      return;
    }

    const spendable = Number(walletBalance.amount);

    if (amount + fee > spendable) {
      setWalletError(
        `Insufficient balance. Required: ${amount + fee} uCNPY. Available: ${spendable} uCNPY.`
      );
      return;
    }

    if (!walletPassword) {
      setWalletError("Enter the wallet password to sign the transaction.");
      return;
    }

    setWalletPreparing(true);

    try {
      const response = await request("/wallet/prepare-send", {
        method: "POST",
        body: JSON.stringify({
          nickname: walletNickname,
          password: walletPassword,
          output: walletRecipient.trim(),
          amount,
          fee,
          memo: walletMemo,
        }),
      });

      setWalletPrepared(response.data ?? null);
      setWalletPassword("");
    } catch (error) {
      setWalletError(
        error instanceof Error ? error.message : "Transaction preparation failed."
      );
    } finally {
      setWalletPreparing(false);
    }
  }

  async function submitWalletTransaction() {
    if (!walletPrepared) return;

    const confirmed = window.confirm(
      "Broadcast this signed transaction to the Canopy network? This action cannot be reversed."
    );

    if (!confirmed) return;

    setWalletSubmitLoading(true);
    setWalletSubmitError("");
    setWalletSubmitResult(null);

    try {
      const response = await request("/wallet/submit-transaction", {
        method: "POST",
        body: JSON.stringify({ transaction: walletPrepared }),
      });

      setWalletSubmitResult(response.data ?? null);
    } catch (error) {
      setWalletSubmitError(
        error instanceof Error ? error.message : "Transaction submission failed."
      );
    } finally {
      setWalletSubmitLoading(false);
    }
  }

  const navItems = [
    { name: "Network", icon: Network },
    { name: "Fix a Tx", icon: FileSearch },
    { name: "Transaction Workbench", icon: ArrowLeftRight },
    { name: "Apps", icon: Blocks },
    { name: "Plugin Diagnostics", icon: Puzzle },
    { name: "State Inspector", icon: Search },
    { name: "Application Studio", icon: Blocks },
    { name: "Plugin Workbench", icon: Puzzle },
    { name: "Faucet", icon: Database },
    { name: "Start", icon: Code2 },
    { name: "Changes", icon: Activity },
    { name: "API Playground", icon: Code2 },
  ];

  const blockHeaders = blocks.map(
    (block) => block.blockHeader || block.header || {}
  );

  const blockHeights = blockHeaders
    .map((header) => Number(header.height))
    .filter(Number.isFinite);

  const latestBlockHeight = blockHeights.length
    ? Math.max(...blockHeights)
    : null;

  const averageBlockTransactions = blockHeaders.length
    ? blockHeaders.reduce((sum, header) => {
        const count = Number(header.totalTxs);
        return sum + (Number.isFinite(count) ? count : 0);
      }, 0) / blockHeaders.length
    : null;

  const heightComparison =
    height === null || latestBlockHeight === null
      ? "Awaiting data"
      : height === latestBlockHeight
        ? "In agreement"
        : `${Math.abs(height - latestBlockHeight).toLocaleString()} blocks apart`;

  const filteredApps = canopyApps.filter((app) => {
    const matchesFilter =
      appFilter === "All" || app.status === appFilter;

    const searchText = [
      app.name,
      app.category,
      app.description,
      app.purpose,
      ...app.technology,
    ].join(" ").toLowerCase();

    return matchesFilter && searchText.includes(appSearch.toLowerCase());
  });

  const selectedApp = canopyApps.find(
    (app) => app.id === selectedAppId
  );

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-white/10 bg-[#0b1220] p-5 lg:flex lg:flex-col">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2.5">
            <Blocks size={22} />
          </div>
          <div>
            <h1 className="font-bold tracking-wide text-white">CANOPY</h1>
            <p className="text-xs text-slate-500">Builder Desk</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Developer tools
        </p>

        <nav className="space-y-1">
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setPage(name)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                page === name
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {name}
              {["Application Studio", "Plugin Workbench", "Faucet"].includes(name) && (
                <span className="ml-auto text-xs text-slate-600">Limited</span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
            <ShieldCheck size={17} className="text-blue-400" />
            Developer workspace
          </div>
          <p className="text-xs leading-5 text-slate-500">
            Tools for building, monitoring and troubleshooting on Canopy.
          </p>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#080d18]/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-slate-500">Canopy / Developer workspace</p>
            <h2 className="mt-1 text-lg font-semibold text-white">{page}</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs">
              <span className={`h-2 w-2 rounded-full ${nodeOnline ? "bg-emerald-400" : "bg-red-400"}`} />
              {nodeOnline ? "Node connected" : "Node disconnected"}
            </div>
            <button
              onClick={() => void loadNetwork()}
              className="rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              title="Refresh network"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">
          {page === "Network" && (
            <>
              <section className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">Network overview</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Live information from your configured Canopy node.
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  Last updated: {lastUpdated || "Not available"}
                </p>
              </section>

              {networkError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                  <CircleAlert size={19} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Cannot retrieve network data</p>
                    <p className="mt-1 text-red-300/70">{networkError}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Check that your Canopy node is running and its RPC endpoint is reachable.
                    </p>
                  </div>
                </div>
              )}

              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Server} label="Node status" value={nodeOnline ? "Connected" : "Offline"} detail="Public RPC connection" />
                <StatCard icon={Database} label="Node version" value={nodeVersion} detail="Version reported by Canopy RPC" />
                <StatCard icon={Blocks} label="Reported height" value={height === null ? "Unavailable" : height.toLocaleString()} detail="Height endpoint response" />
                <StatCard icon={Activity} label="Latest block query" value={latestBlockHeight === null ? "Unavailable" : latestBlockHeight.toLocaleString()} detail={`${blocks.length} block records returned`} />
                <StatCard icon={Clock3} label="Height comparison" value={heightComparison} detail="Reported height versus latest returned block" />
                <StatCard icon={Activity} label="Average transactions" value={averageBlockTransactions === null ? "Unavailable" : averageBlockTransactions.toFixed(1)} detail="Average header total across returned blocks" />
                <StatCard icon={RefreshCw} label="Height RPC latency" value={rpcLatency === null ? "Measuring..." : `${rpcLatency} ms`} detail="Measured response time for height request" />
                <StatCard icon={Clock3} label="Refresh interval" value="15 seconds" detail="Automatic network refresh" />
              </section>

              <section className="rounded-xl border border-white/10 bg-[#0d1626]">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div>
                    <h3 className="font-semibold text-white">Latest blocks</h3>
                    <p className="mt-1 text-xs text-slate-500">Most recent blocks returned by the node.</p>
                  </div>
                  <span className="text-xs text-slate-500">Latest 10 requested</span>
                </div>

                {loading && blocks.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">Loading blocks...</p>
                ) : blocks.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">
                    No block records available. Connect to a running Canopy node to populate this table.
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
                            <tr key={`${blockHeight}-${index}`} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                              <td className="px-5 py-4">
                                <button
                                  type="button"
                                  onClick={() => void inspectBlock(Number(blockHeight))}
                                  className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
                                >
                                  {String(blockHeight)}
                                </button>
                              </td>
                              <td className="px-5 py-4 text-slate-400">{header.totalTxs ?? (Array.isArray(txs) ? txs.length : "Not provided")}</td>
                              <td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-slate-500">{String(hash)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {(selectedBlockLoading || selectedBlockError || selectedBlock) && (
                <section className="space-y-4 rounded-xl border border-blue-500/20 bg-[#0d1626] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">Block inspector</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Detailed information returned by the Canopy node.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBlock(null);
                        setSelectedBlockError("");
                      }}
                      className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 hover:bg-white/5"
                    >
                      Close
                    </button>
                  </div>

                  {selectedBlockLoading && (
                    <p className="text-sm text-slate-400">Loading block details...</p>
                  )}

                  {selectedBlockError && (
                    <p className="text-sm text-red-300">{selectedBlockError}</p>
                  )}

                  {selectedBlock && (() => {
                    const header = selectedBlock.blockHeader || selectedBlock.header || {};
                    const blockTime = Number(header.time);
                    const timestamp = Number.isFinite(blockTime) && blockTime > 0
                      ? new Date(blockTime / 1000).toLocaleString()
                      : "Not provided";
                    const events = Array.isArray(selectedBlock.events)
                      ? selectedBlock.events
                      : [];
                    const transactions = blockTransactions;
                    const selectedHeight = Number(header.height);

                    return (
                      <div className="space-y-3">
                        <InfoRow label="Block height" value={header.height ?? "Not provided"} />
                        <InfoRow label="Block hash" value={header.hash ?? "Not provided"} />
                        <InfoRow label="Timestamp" value={timestamp} />
                        <InfoRow label="Proposer" value={header.proposerAddress ?? "Not provided"} />
                        <InfoRow label="Transactions" value={header.totalTxs ?? "Not provided"} />
                        <InfoRow label="Previous block hash" value={header.lastBlockHash ?? "Not provided"} />
                        <InfoRow label="State root" value={header.stateRoot ?? "Not provided"} />
                        <InfoRow label="Transaction root" value={header.transactionRoot ?? "Not provided"} />
                        <InfoRow label="Network ID" value={header.networkID ?? "Not provided"} />

                        <div className="border-t border-white/10 pt-3">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white">
                              Block transactions ({blockTxTotalCount})
                            </p>
                            <span className="text-xs text-slate-500">
                              Page {blockTxPage} of {blockTxTotalPages}
                            </span>
                          </div>

                          {blockTxLoading ? (
                            <p className="text-sm text-slate-400">
                              Loading transactions from Canopy...
                            </p>
                          ) : blockTxError ? (
                            <p className="text-sm text-red-300">{blockTxError}</p>
                          ) : transactions.length === 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs text-slate-400">
                                Transaction records returned by query: 0.
                              </p>
                              {Number(header.totalTxs ?? 0) > 0 && (
                                <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-200">
                                  Header and transaction query do not currently reconcile.
                                  The block header declares {header.totalTxs} transactions,
                                  but the transaction query returned no records.
                                  This does not establish that the block contains no transactions.
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {transactions.map((tx: CanopyTransaction, index: number) => (
                                <div
                                  key={tx.txHash || `transaction-${index}`}
                                  className="rounded-lg border border-white/5 bg-black/20 p-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-blue-300">
                                      {tx.messageType || "Unknown message type"}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                      {tx.committed === true
                                        ? "Committed"
                                        : tx.committed === false
                                          ? "Pending"
                                          : "Status not provided"}
                                    </span>
                                  </div>

                                  <p className="mt-2 break-all font-mono text-xs text-slate-400">
                                    {tx.txHash || "Transaction hash not provided"}
                                  </p>

                                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs text-slate-500">
                                      Index: {tx.index ?? index}
                                    </span>
                                    <button
                                      type="button"
                                      disabled={!tx.txHash}
                                      onClick={() => {
                                        setTxHash(tx.txHash ?? "");
                                        setTxResult(null);
                                        setTxError("");
                                        setPage("Fix a Tx");
                                      }}
                                      className="rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                      Inspect in Fix a Tx
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              disabled={blockTxLoading || blockTxPage <= 1}
                              onClick={() => void loadBlockTransactions(selectedHeight, blockTxPage - 1)}
                              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-40"
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              disabled={blockTxLoading || blockTxPage >= blockTxTotalPages}
                              onClick={() => void loadBlockTransactions(selectedHeight, blockTxPage + 1)}
                              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-40"
                            >
                              Next
                            </button>
                          </div>
                        </div>

                        <div className="border-t border-white/10 pt-3">
                          <p className="mb-2 text-sm font-semibold text-white">
                            Block events ({events.length})
                          </p>
                          {events.length === 0 ? (
                            <p className="text-xs text-slate-500">No events returned for this block.</p>
                          ) : (
                            <div className="space-y-2">
                              {events.map((event: CanopyEvent, index: number) => (
                                <div key={`${event.eventType || "event"}-${index}`} className="rounded-lg border border-white/5 bg-black/20 p-3">
                                  <p className="text-sm font-medium text-blue-300">
                                    {event.eventType || "Event"}
                                  </p>
                                  <p className="mt-1 break-all text-xs text-slate-400">
                                    {JSON.stringify(event.msg ?? {})}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    Reference: {event.reference ?? "Not provided"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </section>
              )}

              <p className="text-xs text-slate-600">
                Peer, consensus and system resource monitoring will be enabled after the admin RPC access is secured.
              </p>
            </>
          )}

          {page === "Transaction Workbench" && (
            <div className="max-w-5xl space-y-6">
              <section>
                <h3 className="text-2xl font-bold text-white">Transaction Workbench</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Prepare, review and submit native Canopy send transactions.
                </p>
              </section>

              <section className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 text-blue-400" size={19} />
                  <div>
                    <p className="text-sm font-semibold text-blue-300">Two-step transaction signing</p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Preparation signs the transaction locally through the node's private admin interface.
                      It does not broadcast. Broadcasting requires a separate confirmation.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-white/10 bg-[#0d1626] p-5 md:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-white">Wallet connection</h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Accounts available in the node's local keystore.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadWalletData()}
                    disabled={walletLoading}
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
                  >
                    <RefreshCw size={14} />
                    {walletLoading ? "Refreshing..." : "Refresh wallet"}
                  </button>
                </div>

                {walletError && (
                  <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-300">
                    {walletError}
                  </div>
                )}

                {!walletLoading && walletAccounts.length === 0 && !walletError && (
                  <p className="rounded-lg border border-white/5 bg-black/20 p-4 text-sm text-slate-500">
                    No wallet accounts were returned. Check that the node is running and its local keystore contains an account.
                  </p>
                )}

                <form onSubmit={prepareWalletTransaction} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Sender account
                    </label>
                    <select
                      value={walletNickname}
                      onChange={(event) => {
                        setWalletNickname(event.target.value);
                        setWalletPrepared(null);
                        setWalletSubmitResult(null);
                      }}
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    >
                      <option value="">Select wallet account</option>
                      {walletAccounts.map((account: WalletAccount, index: number) => {
                        const nickname = String(
                          account.nickname ?? account.Nickname ?? ""
                        );
                        const address = account.address ?? account.Address ?? "";
                        return (
                          <option key={`${nickname}-${index}`} value={nickname}>
                            {nickname || `Account ${index + 1}`}
                            {address ? ` (${String(address)})` : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <section className="rounded-xl border border-white/10 bg-black/20 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h4 className="text-sm font-semibold text-white">Account balance</h4>
                      <button
                        type="button"
                        onClick={() => void loadWalletBalance()}
                        disabled={walletBalanceLoading || !walletNickname}
                        className="text-xs text-blue-400 hover:text-blue-300 disabled:opacity-50"
                      >
                        {walletBalanceLoading ? "Refreshing..." : "Refresh balance"}
                      </button>
                    </div>

                    {walletBalanceLoading && (
                      <p className="text-sm text-slate-400">Loading account balance...</p>
                    )}

                    {walletBalanceError && (
                      <p className="text-sm text-red-300">{walletBalanceError}</p>
                    )}

                    {walletBalance && (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-xs text-slate-500">Spendable</p>
                          <p className="mt-1 text-lg font-semibold text-emerald-400">
                            {Number(walletBalance.amount ?? 0).toLocaleString()} <span className="text-xs">uCNPY</span>
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Total balance</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {Number(walletBalance.totalAmount ?? walletBalance.amount ?? 0).toLocaleString()} uCNPY
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Vested</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {Number(walletBalance.vestedAmount ?? 0).toLocaleString()} uCNPY
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Locked</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {Number(walletBalance.lockedAmount ?? 0).toLocaleString()} uCNPY
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Account nonce</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {Number(walletBalance.nonce ?? 0).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}

                    {!walletBalance && !walletBalanceLoading && !walletBalanceError && (
                      <p className="text-sm text-slate-500">Select an account to retrieve its balance.</p>
                    )}
                  </section>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Recipient Canopy address
                    </label>
                    <input
                      value={walletRecipient}
                      onChange={(event) => {
                        setWalletRecipient(event.target.value);
                        setWalletPrepared(null);
                      }}
                      placeholder="Enter recipient address"
                      autoComplete="off"
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 font-mono text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Amount (uCNPY)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={walletAmount}
                        onChange={(event) => {
                          setWalletAmount(event.target.value);
                          setWalletPrepared(null);
                        }}
                        placeholder="Amount in micro-CNPY"
                        className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Network fee (uCNPY)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={walletFee}
                        onChange={(event) => {
                          setWalletFee(event.target.value);
                          setWalletPrepared(null);
                        }}
                        placeholder="Fee in micro-CNPY"
                        className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Suggested fee is loaded from the network fee parameters. Verify it before signing.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Memo (optional)
                    </label>
                    <input
                      value={walletMemo}
                      onChange={(event) => {
                        setWalletMemo(event.target.value);
                        setWalletPrepared(null);
                      }}
                      placeholder="Transaction memo"
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Wallet password
                    </label>
                    <input
                      type="password"
                      value={walletPassword}
                      onChange={(event) => setWalletPassword(event.target.value)}
                      autoComplete="new-password"
                      placeholder="Enter password to sign"
                      className="w-full rounded-lg border border-white/10 bg-[#080d18] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Used only for transaction preparation. It is cleared after successful signing.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={walletPreparing || walletLoading || walletAccounts.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    <ShieldCheck size={16} />
                    {walletPreparing ? "Preparing signed transaction..." : "Prepare transaction"}
                  </button>
                </form>
              </section>

              {walletPrepared && (
                <section className="space-y-4 rounded-xl border border-emerald-500/20 bg-[#0d1626] p-5 md:p-7">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-emerald-400" size={19} />
                    <h4 className="font-semibold text-white">Signed transaction prepared</h4>
                  </div>
                  <p className="text-sm leading-6 text-slate-400">
                    The node returned a signed transaction. It has not been broadcast. Review the transaction before proceeding.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/5 bg-black/20 p-3">
                      <p className="text-xs text-slate-500">Sender account</p>
                      <p className="mt-1 break-all text-sm text-white">{walletNickname}</p>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-black/20 p-3">
                      <p className="text-xs text-slate-500">Amount</p>
                      <p className="mt-1 text-sm text-white">{Number(walletAmount).toLocaleString()} uCNPY</p>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-black/20 p-3">
                      <p className="text-xs text-slate-500">Recipient</p>
                      <p className="mt-1 break-all font-mono text-xs text-white">{walletRecipient}</p>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-black/20 p-3">
                      <p className="text-xs text-slate-500">Fee</p>
                      <p className="mt-1 text-sm text-white">{Number(walletFee).toLocaleString()} uCNPY</p>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-white/10">
                    <div className="border-b border-white/10 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Signed transaction JSON
                      </p>
                    </div>
                    <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all bg-black/30 p-4 text-xs leading-5 text-blue-200">
                      {JSON.stringify(walletPrepared, null, 2)}
                    </pre>
                  </div>

                  {!walletSubmitResult && (
                    <button
                      type="button"
                      onClick={() => void submitWalletTransaction()}
                      disabled={walletSubmitLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 sm:w-auto"
                    >
                      <ArrowLeftRight size={16} />
                      {walletSubmitLoading ? "Submitting..." : "Review and broadcast transaction"}
                    </button>
                  )}

                  {walletSubmitError && (
                    <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-300">
                      {walletSubmitError}
                    </div>
                  )}

                  {walletSubmitResult && (
                    <div className="space-y-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                        <CheckCircle2 size={17} /> Submission response received
                      </p>
                      <pre className="overflow-auto whitespace-pre-wrap break-all text-xs text-slate-300">
                        {JSON.stringify(walletSubmitResult, null, 2)}
                      </pre>
                      <button
                        type="button"
                        onClick={() => {
                          const hash =
                            walletSubmitResult?.txHash ??
                            walletSubmitResult?.hash ??
                            walletSubmitResult?.transactionHash ??
                            walletSubmitResult?.txHashes?.[0];

                          if (hash) {
                            setTxHash(String(hash));
                            setTxResult(null);
                            setTxError("");
                            setPage("Fix a Tx");
                          }
                        }}
                        className="text-sm font-medium text-blue-400 hover:text-blue-300"
                      >
                        Open transaction diagnostics
                      </button>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {page === "Fix a Tx" && (
            <>
              <section>
                <h3 className="text-2xl font-bold text-white">Transaction diagnostics</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Inspect a Canopy transaction and understand the result returned by the node.
                </p>
              </section>

              <section className="max-w-3xl rounded-xl border border-white/10 bg-[#0d1626] p-5 md:p-7">
                <form onSubmit={inspectTransaction}>
                  <label htmlFor="txhash" className="mb-2 block text-sm font-medium text-slate-300">
                    Transaction hash
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Search size={17} className="absolute left-3 top-3.5 text-slate-500" />
                      <input
                        id="txhash"
                        value={txHash}
                        onChange={(event) => setTxHash(event.target.value)}
                        placeholder="Paste transaction hash..."
                        className="w-full rounded-lg border border-white/10 bg-[#080d18] py-3 pl-10 pr-3 font-mono text-sm text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={txLoading}
                      className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Search size={16} />
                      {txLoading ? "Inspecting..." : "Inspect transaction"}
                    </button>
                  </div>
                </form>
              </section>

              {txError && (
                <div className="max-w-3xl rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                  <div className="flex items-center gap-2 font-medium">
                    <XCircle size={18} />
                    Transaction lookup unsuccessful
                  </div>
                  <p className="mt-2 text-red-300/70">{txError}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    A transaction not found by this endpoint is not automatically proof that it failed.
                  </p>
                </div>
              )}

              {txResult && (
                <section className="max-w-3xl space-y-4 rounded-xl border border-white/10 bg-[#0d1626] p-5 md:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold text-white">Transaction result</h3>
                    {txResult.committed === true ? (
                      <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
                        <CheckCircle2 size={15} /> Committed
                      </span>
                    ) : txResult.committed === false ? (
                      <span className="flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
                        <Clock3 size={15} /> Pending
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-500/10 px-3 py-1.5 text-xs text-slate-400">
                        Status not provided
                      </span>
                    )}
                  </div>

                  <InfoRow label="Transaction hash" value={txResult.txHash || txHash} />
                  <InfoRow label="Message type" value={txResult.messageType || "Not provided"} />
                  <InfoRow label="Block height" value={txResult.height ?? "Not provided"} />
                  <InfoRow label="Transaction index" value={txResult.index ?? "Not provided"} />
                  <InfoRow label="Sender bytes" value={formatByteField(txResult.sender)} />
                  <InfoRow label="Recipient bytes" value={formatByteField(txResult.recipient)} />

                  <div className="rounded-lg border border-white/5 bg-black/20 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Diagnostic interpretation</p>
                    <p className="text-sm leading-6 text-slate-300">
                      {txResult.committed === true
                        ? "The node reports that this transaction is committed. This confirms inclusion, not necessarily that every application-level operation succeeded."
                        : txResult.committed === false
                          ? "The node reports that this transaction is pending. It has not been confirmed as committed."
                          : "The node returned transaction data, but did not provide a committed status. Further verification is required."}
                    </p>
                  </div>
                </section>
              )}

              <section className="rounded-xl border border-white/10 bg-[#0d1626]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
                  <div>
                    <h3 className="font-semibold text-white">Failed transaction cache</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Failed transactions currently exposed by the Canopy node.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadFailedTransactions()}
                    disabled={failedTxLoading}
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 disabled:opacity-50"
                  >
                    <RefreshCw size={14} />
                    {failedTxLoading ? "Loading..." : "Load failed transactions"}
                  </button>
                </div>

                {failedTxError && (
                  <div className="p-5 text-sm text-red-300">
                    {failedTxError}
                  </div>
                )}

                {!failedTxLoading && !failedTxError && failedTxs.length === 0 && (
                  <div className="p-5 text-sm text-slate-500">
                    {failedTxLoaded
                      ? "No failed transactions are currently exposed by the node's failed-transaction cache. This does not establish that no transactions have failed."
                      : 'Select "Load failed transactions" to query the node.'}
                  </div>
                )}

                {failedTxs.length > 0 && (
                  <div className="divide-y divide-white/5">
                    {failedTxs.map((tx: CanopyTransaction, index: number) => {
                      const hash = tx.txHash || tx.hash || tx.transactionHash || "";
                      return (
                        <div key={hash || `failed-${index}`} className="space-y-2 p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-medium text-red-300">
                              {tx.messageType || tx.type || "Failed transaction"}
                            </span>
                            <span className="text-xs text-slate-500">
                              {tx.height !== undefined ? `Block ${tx.height}` : "Block not provided"}
                            </span>
                          </div>
                          <p className="break-all font-mono text-xs text-slate-400">
                            {hash || "Transaction hash not provided"}
                          </p>
                          <p className="text-xs leading-5 text-slate-500">
                            {tx.error || tx.reason || tx.message || "The node returned this record without a readable failure explanation."}
                          </p>
                          {hash && (
                            <button
                              type="button"
                              onClick={() => {
                                setTxHash(hash);
                                setTxResult(null);
                                setTxError("");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="text-xs font-medium text-blue-400 hover:text-blue-300"
                            >
                              Copy hash into transaction lookup
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="max-w-3xl rounded-xl border border-white/10 bg-white/[0.02] p-5">
                <h3 className="mb-2 text-sm font-semibold text-slate-300">Important diagnostic note</h3>
                <p className="text-xs leading-6 text-slate-500">
                  The failed transaction endpoint currently exposes the node's failed transaction cache. It is not a complete historical record of every failed transaction. We will add that check and log-based explanations as the next diagnostic layer.
                </p>
              </section>
            </>
          )}


          {page === "Apps" && (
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
          )}

          {page === "Plugin Diagnostics" && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">Plugin Diagnostics</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Check connectivity to a Canopy plugin's independent RPC service.
                  </p>
                </div>
                <button
                  onClick={() => void runPluginDiagnostics()}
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
          )}

          {page === "API Playground" && (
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
                    onClick={() => void runPlaygroundQuery()}
                    disabled={playgroundLoading}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                  >
                    {playgroundLoading ? "Sending request..." : "Send request"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaygroundPath("/v1/query/height");
                      setPlaygroundMethod("POST");
                      setPlaygroundBody("{}");
                      setPlaygroundResult(null);
                      setPlaygroundError("");
                    }}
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
          )}

          {page === "State Inspector" && (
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

                <form className="mt-4 space-y-3" onSubmit={(event) => {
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

              <button onClick={() => setPage("API Playground")} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300">
                Open API Playground
              </button>
            </section>
          )}

          {page === "Application Studio" && (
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
          )}

          {page === "Plugin Workbench" && (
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
              <button onClick={() => setPage("Plugin Diagnostics")} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white">Open Plugin Diagnostics</button>
            </section>
          )}

          {page === "Faucet" && (
            <section className="rounded-xl border border-white/10 bg-[#0d1626] p-6">
              <h3 className="text-2xl font-bold text-white">Canopy Faucet</h3>
              <p className="mt-3 text-sm text-slate-400">Faucet distribution is not configured in this Builder Desk instance. No tokens can be requested from this page yet.</p>
            </section>
          )}

          {page === "Start" && (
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
          )}

          {page === "Changes" && (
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
          )}

          {page !== "Network" && page !== "Fix a Tx" && page !== "Apps" && page !== "Plugin Diagnostics" && page !== "API Playground" && page !== "Transaction Workbench" && page !== "State Inspector" && page !== "Application Studio" && page !== "Plugin Workbench" && page !== "Faucet" && page !== "Start" && page !== "Changes" && (
            <section className="rounded-xl border border-white/10 bg-[#0d1626] p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <LayoutDashboard size={23} />
              </div>
              <h3 className="text-xl font-semibold text-white">{page}</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                This workspace module is not yet available.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail }: StatCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0d1626] p-5">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <Icon size={19} className="text-blue-400" />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="max-w-full break-all font-mono text-xs text-slate-300 sm:max-w-[65%] sm:text-right">
        {String(value)}
      </span>
    </div>
  );
}

export default App;
