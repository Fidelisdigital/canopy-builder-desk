import express from "express";
import { createAppchainRegistryRouter } from "./appchainRegistry";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { readdir, readFile } from "node:fs/promises";

const app = express();

const PORT = Number(process.env.PORT || 8081);
const CANOPY_RPC_URL = (
  process.env.CANOPY_RPC_URL || "http://127.0.0.1:50002"
).replace(/\/+$/, "");

const CANOPY_ADMIN_URL = (
  process.env.CANOPY_ADMIN_URL || "http://127.0.0.1:50003"
).replace(/\/+$/, "");

const PLUGIN_RPC_URL = (
  process.env.PLUGIN_RPC_URL || "http://127.0.0.1:50010"
).replace(/\/+$/, "");

const CORS_ORIGIN =
  process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/appchains", createAppchainRegistryRouter());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { ok: false, error: "Too many API requests. Try again later." },
});

const walletLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { ok: false, error: "Too many wallet requests. Try again later." },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { ok: false, error: "Too many transaction submissions. Try again later." },
});

app.use("/api", apiLimiter);
app.use("/api/wallet", walletLimiter);
app.use("/api/wallet/submit-transaction", submitLimiter);

type RpcMethod = "GET" | "POST";

async function canopyRequest(
  res: express.Response,
  url: string,
  method: RpcMethod = "GET",
  body?: unknown
) {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(8000),
    });

    const raw = await response.text();

    let data: unknown = null;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = raw;
    }

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        error: "Canopy RPC returned an error",
        status: response.status,
        details: data,
      });
    }

    return res.json({
      ok: true,
      data,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown connection error";

    return res.status(502).json({
      ok: false,
      error: "Unable to reach Canopy node",
      details: message,
    });
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "Canopy Builder Desk API",
  });
});

// READ-ONLY API PLAYGROUND
app.post("/api/playground/request", async (req, res) => {
  const { method, path, body } = req.body ?? {};

  const allowed: Record<string, "GET" | "POST"> = {
    "/v1/": "GET",
    "/v1/query/height": "POST",
    "/v1/query/blocks": "POST",
    "/v1/query/block-by-height": "POST",
    "/v1/query/txs-by-height": "POST",
    "/v1/query/account": "POST",
    "/v1/query/fee-params": "POST",
  };

  if (
    typeof path !== "string" ||
    !Object.prototype.hasOwnProperty.call(allowed, path) ||
    method !== allowed[path]
  ) {
    return res.status(400).json({
      ok: false,
      error: "Endpoint or method is not permitted by the read-only Playground.",
    });
  }

  if (
    method === "POST" &&
    (body === null || typeof body !== "object" || Array.isArray(body))
  ) {
    return res.status(400).json({
      ok: false,
      error: "A JSON object is required for POST requests.",
    });
  }

  const started = performance.now();

  try {
    const response = await fetch(`${CANOPY_RPC_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
      },
      ...(method === "POST" ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(8000),
    });

    const raw = await response.text();
    let data: unknown = raw;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      // Preserve non-JSON RPC responses as text.
    }

    return res.status(response.status).json({
      ok: response.ok,
      status: response.status,
      elapsedMs: Math.round(performance.now() - started),
      data,
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      error: error instanceof Error ? error.message : "Canopy RPC request failed.",
      elapsedMs: Math.round(performance.now() - started),
    });
  }
});

// NODE VERSION

app.get("/api/network/version", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/`
  );
});

// NETWORK

app.get("/api/network/height", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/height`,
    "POST",
    {}
  );
});

app.post("/api/network/blocks", (req, res) => {
  const pageNumber = Number(req.body?.pageNumber ?? 1);
  const perPage = Number(req.body?.perPage ?? 10);

  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    !Number.isInteger(perPage) ||
    perPage < 1 ||
    perPage > 100
  ) {
    return res.status(400).json({
      ok: false,
      error: "Invalid pagination parameters",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/blocks`,
    "POST",
    { pageNumber, perPage }
  );
});

app.get("/api/network/block/:height", (req, res) => {
  const height = Number(req.params.height);

  if (!Number.isSafeInteger(height) || height < 1) {
    return res.status(400).json({
      ok: false,
      error: "Invalid block height",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/block-by-height`,
    "POST",
    { height }
  );
});

// BLOCK TRANSACTIONS
app.post("/api/network/block/:height/transactions", (req, res) => {
  const height = Number(req.params.height);
  const pageNumber = Number(req.body?.pageNumber ?? 1);
  const perPage = Number(req.body?.perPage ?? 50);

  if (!Number.isSafeInteger(height) || height < 1) {
    return res.status(400).json({
      ok: false,
      error: "Invalid block height",
    });
  }

  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    !Number.isInteger(perPage) ||
    perPage < 1 ||
    perPage > 100
  ) {
    return res.status(400).json({
      ok: false,
      error: "Invalid transaction pagination parameters",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/txs-by-height`,
    "POST",
    { height, pageNumber, perPage }
  );
});

// ADMIN NODE MONITORING

app.get("/api/network/peers", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_ADMIN_URL}/v1/admin/peer-info`
  );
});

app.get("/api/network/consensus", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_ADMIN_URL}/v1/admin/consensus-info`
  );
});

app.get("/api/network/resources", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_ADMIN_URL}/v1/admin/resource-usage`
  );
});

// PLUGIN DIAGNOSTICS

app.get("/api/plugins/diagnostics", async (_req, res) => {
  const paths = ["/", "/v1/"];

  const checks = await Promise.all(
    paths.map(async (path) => {
      const started = performance.now();

      try {
        const response = await fetch(`${PLUGIN_RPC_URL}${path}`, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(5000),
        });

        return {
          path,
          reachable: true,
          httpStatus: response.status,
          responseTimeMs: Math.round(performance.now() - started),
          status: response.status === 404
            ? "Service responded. No route is registered at this path."
            : response.ok ? "HTTP success" : "HTTP response received",
        };
      } catch (error) {
        return {
          path,
          reachable: false,
          httpStatus: null,
          responseTimeMs: Math.round(performance.now() - started),
          status: error instanceof Error ? error.message : "Connection failed",
        };
      }
    })
  );

  const logPath = process.env.PLUGIN_LOG_PATH || "/tmp/plugin/go-plugin.log";
  let log = "";
  let logReadable = false;

  try {
    log = await readFile(logPath, "utf8");
    logReadable = true;
  } catch {
    // Missing log is reported as unavailable, not as a plugin failure.
  }

  let pluginProcess = false;
  let processCount = 0;

  try {
    const entries = await readdir("/proc");

    for (const entry of entries) {
      if (!/^\d+$/.test(entry)) continue;

      try {
        const cmdline = await readFile(`/proc/${entry}/cmdline`, "utf8");
        const executable = cmdline.split("\0", 1)[0];
        if (executable.endsWith("/plugin/go/go-plugin")) {
          pluginProcess = true;
          processCount++;
        }
      } catch {
        // Process may have exited during inspection.
      }
    }
  } catch {
    // /proc unavailable.
  }

  const handshakeStarted =
    log.includes("Handshaking with FSM") &&
    log.includes("Received FSM response");

  const beginObserved = /Received begin request from FSM/i.test(log);
  const endObserved = /Received end request from FSM/i.test(log);
  const checkTxObserved = /CheckTx\(\) called with request|Received check request from FSM/i.test(log);
  const deliverTxObserved = /DeliverTx\(\) called with request|Received deliver request from FSM/i.test(log);

  const evidence = [
    {
      name: "Plugin process",
      status: pluginProcess ? "Running" : "Not detected",
      verified: pluginProcess,
    },
    {
      name: "FSM handshake",
      status: handshakeStarted
        ? "FSM handshake response observed"
        : logReadable ? "Not confirmed in available log" : "Log unavailable",
      verified: handshakeStarted,
    },
    {
      name: "Schema registration",
      status: logReadable
        ? "Not independently verified by available log evidence"
        : "Log unavailable",
      verified: false,
    },
    {
      name: "BeginBlock callback",
      status: beginObserved ? "Observed in plugin log" : "Not observed",
      verified: beginObserved,
    },
    {
      name: "EndBlock callback",
      status: endObserved ? "Observed in plugin log" : "Not observed",
      verified: endObserved,
    },
    {
      name: "CheckTx callback",
      status: checkTxObserved ? "Observed in plugin log" : "Not observed",
      verified: checkTxObserved,
    },
    {
      name: "DeliverTx callback",
      status: deliverTxObserved ? "Observed in plugin log" : "Not observed",
      verified: deliverTxObserved,
    },
  ];

  return res.json({
    ok: true,
    data: {
      service: "Canopy Go Plugin",
      configuredUrl: PLUGIN_RPC_URL,
      reachable: checks.some((check) => check.reachable),
      checks,
      processCount,
      logReadable,
      logPath,
      evidence,
      transactionSupport: "Runtime transaction callback evidence is reported separately. No transaction was submitted by this diagnostic.",
      checkedAt: new Date().toISOString(),
    },
  });
});

// TRANSACTION DIAGNOSTICS

app.get("/api/transactions/:hash", (req, res) => {
  const hash = String(req.params.hash ?? "").trim();

  if (!/^[0-9a-fA-F]+$/.test(hash) || hash.length < 2 || hash.length > 128) {
    return res.status(400).json({
      ok: false,
      error: "Invalid transaction hash",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/tx-by-hash`,
    "POST",
    { hash }
  );
});

app.post("/api/transactions/failed", (req, res) => {
  const pageNumber = Number(req.body?.pageNumber ?? 1);
  const perPage = Number(req.body?.perPage ?? 20);

  if (
    !Number.isInteger(pageNumber) ||
    pageNumber < 1 ||
    !Number.isInteger(perPage) ||
    perPage < 1 ||
    perPage > 100
  ) {
    return res.status(400).json({
      ok: false,
      error: "Invalid pagination parameters",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/failed-txs`,
    "POST",
    { pageNumber, perPage }
  );
});


// TRANSACTION WORKBENCH

app.get("/api/wallet/accounts", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_ADMIN_URL}/v1/admin/keystore-nicknames`,
    "GET"
  );
});

app.post("/api/wallet/fee-params", (_req, res) => {
  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/fee-params`,
    "POST",
    {}
  );
});

app.post("/api/wallet/balance", (req, res) => {
  const address = req.body?.address;

  if (
    typeof address !== "string" ||
    !/^[0-9a-fA-F]{40}$/.test(address)
  ) {
    return res.status(400).json({
      ok: false,
      error: "A valid 40-character Canopy account address is required.",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/query/account`,
    "POST",
    { height: 0, address }
  );
});

app.post("/api/wallet/prepare-send", (req, res) => {
  const { nickname, password, output, amount, fee, memo } = req.body ?? {};

  if (
    typeof nickname !== "string" || !nickname.trim() ||
    typeof password !== "string" || !password ||
    typeof output !== "string" || !/^[0-9a-fA-F]{40}$/.test(output.trim()) ||
    !Number.isSafeInteger(amount) || amount <= 0 ||
    !Number.isSafeInteger(fee) || fee < 0 ||
    (memo !== undefined && (typeof memo !== "string" || memo.length > 256))
  ) {
    return res.status(400).json({
      ok: false,
      error: "Provide a wallet nickname, password, recipient address, positive integer amount, and valid fee.",
    });
  }

  // Preparation must never broadcast. Submission is a separate operation.
  const payload = {
    nickname: nickname.trim(),
    password,
    output: output.trim(),
    amount,
    fee,
    memo: typeof memo === "string" ? memo : "",
    submit: false,
  };

  return canopyRequest(
    res,
    `${CANOPY_ADMIN_URL}/v1/admin/tx-send`,
    "POST",
    payload
  );
});

app.post("/api/wallet/submit-transaction", (req, res) => {
  const transaction = req.body?.transaction;

  if (
    !transaction ||
    typeof transaction !== "object" ||
    Array.isArray(transaction) ||
    typeof transaction.type !== "string" ||
    !transaction.type.trim() ||
    transaction.msg === undefined
  ) {
    return res.status(400).json({
      ok: false,
      error: "A prepared Canopy transaction object is required.",
    });
  }

  return canopyRequest(
    res,
    `${CANOPY_RPC_URL}/v1/tx`,
    "POST",
    transaction
  );
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Builder Desk API running on port ${PORT}`);
  console.log(`Public Canopy RPC: ${CANOPY_RPC_URL}`);
  console.log("Admin RPC: configured privately in backend");
});
