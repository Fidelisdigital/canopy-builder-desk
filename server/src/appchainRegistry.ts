import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export interface Appchain {
  id: string;
  name: string;
  adapter: string;
  chainId: string;
  networkId: string;
  nodeRpcUrl: string;
  pluginRpcUrl: string;
  capabilities: string[];
  createdAt: string;
  updatedAt: string;
}

const router = express.Router();

const registryPath = resolve(
  process.env.APPCHAIN_REGISTRY_PATH || "data/appchains.json"
);

let writeQueue: Promise<void> = Promise.resolve();

async function readRegistry(): Promise<Appchain[]> {
  try {
    const raw = await readFile(registryPath, "utf8");
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error("Appchain registry must contain an array.");
    }

    return parsed as Appchain[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function saveRegistry(entries: Appchain[]): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await mkdir(dirname(registryPath), { recursive: true });

    const temporaryPath = `${registryPath}.${process.pid}.tmp`;

    await writeFile(
      temporaryPath,
      JSON.stringify(entries, null, 2),
      "utf8"
    );

    await rename(temporaryPath, registryPath);
  });

  return writeQueue;
}

function validateEndpoint(value: unknown, field: string): string | null {
  if (typeof value !== "string" || value.length > 2048) {
    return `${field} must be a valid HTTP or HTTPS URL.`;
  }

  try {
    const parsed = new URL(value);

    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash
    ) {
      return `${field} must be an HTTP or HTTPS endpoint without credentials, query parameters or fragments.`;
    }

    return null;
  } catch {
    return `${field} is not a valid URL.`;
  }
}

function validatePayload(body: unknown): {
  data?: Omit<Appchain, "id" | "createdAt" | "updatedAt">;
  error?: string;
} {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "A valid appchain configuration is required." };
  }

  const input = body as Record<string, unknown>;

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const adapter =
    typeof input.adapter === "string" ? input.adapter.trim().toLowerCase() : "generic";
  const chainId = typeof input.chainId === "string" ? input.chainId.trim() : "";
  const networkId = typeof input.networkId === "string" ? input.networkId.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return { error: "Appchain name must contain between 2 and 80 characters." };
  }

  if (!/^[a-z0-9_-]{2,40}$/.test(adapter)) {
    return { error: "Adapter must use 2-40 lowercase letters, numbers, underscores or hyphens." };
  }

  if (chainId.length > 128 || networkId.length > 128) {
    return { error: "Chain ID and network ID cannot exceed 128 characters." };
  }

  const nodeRpcUrl = input.nodeRpcUrl;
  const pluginRpcUrl = input.pluginRpcUrl;

  const nodeError = validateEndpoint(nodeRpcUrl, "nodeRpcUrl");
  if (nodeError) return { error: nodeError };

  const pluginError = validateEndpoint(pluginRpcUrl, "pluginRpcUrl");
  if (pluginError) return { error: pluginError };

  const capabilities = input.capabilities ?? [];

  if (
    !Array.isArray(capabilities) ||
    capabilities.length > 50 ||
    !capabilities.every(
      (item) => typeof item === "string" && item.length > 0 && item.length <= 80
    )
  ) {
    return { error: "Capabilities must be an array of up to 50 short strings." };
  }

  return {
    data: {
      name,
      adapter,
      chainId,
      networkId,
      nodeRpcUrl: (nodeRpcUrl as string).replace(/\/+$/, ""),
      pluginRpcUrl: (pluginRpcUrl as string).replace(/\/+$/, ""),
      capabilities: [...new Set(capabilities as string[])],
    },
  };
}


interface ProbeResult {
  reachable: boolean;
  httpStatus: number | null;
  responseTimeMs: number;
  status: string;
  data?: unknown;
}

async function probeEndpoint(
  url: string,
  method: "GET" | "POST" = "GET",
  body?: unknown
): Promise<ProbeResult> {
  const started = performance.now();

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(5000),
      redirect: "manual",
    });

    const raw = await response.text();
    let data: unknown = raw;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      // Keep non-JSON responses as text.
    }

    return {
      reachable: true,
      httpStatus: response.status,
      responseTimeMs: Math.round(performance.now() - started),
      status: response.ok
        ? "HTTP success"
        : response.status === 404
          ? "Service reachable, endpoint not found"
          : `HTTP ${response.status}`,
      data,
    };
  } catch (error) {
    return {
      reachable: false,
      httpStatus: null,
      responseTimeMs: Math.round(performance.now() - started),
      status: error instanceof Error ? error.message : "Connection failed",
    };
  }
}

router.get("/:id/monitor", async (req, res) => {
  try {
    const entries = await readRegistry();
    const entry = entries.find((item) => item.id === req.params.id);

    if (!entry) {
      return res.status(404).json({
        ok: false,
        error: "Appchain not found.",
      });
    }

    const nodeBase = entry.nodeRpcUrl.replace(/\/+$/, "");
    const pluginBase = entry.pluginRpcUrl.replace(/\/+$/, "");

    const [nodeVersion, nodeHeight] = await Promise.all([
      probeEndpoint(`${nodeBase}/v1/`),
      probeEndpoint(`${nodeBase}/v1/query/height`, "POST", {}),
    ]);

    let pluginChecks: Record<string, ProbeResult>;

    if (entry.adapter === "agentshield") {
      const [vaults, allowances] = await Promise.all([
        probeEndpoint(`${pluginBase}/v1/query/vaults`),
        probeEndpoint(`${pluginBase}/v1/query/allowances`),
      ]);

      pluginChecks = { vaults, allowances };
    } else {
      const [root, version] = await Promise.all([
        probeEndpoint(`${pluginBase}/`),
        probeEndpoint(`${pluginBase}/v1/`),
      ]);

      pluginChecks = { root, version };
    }

    const nodeReachable = nodeVersion.reachable || nodeHeight.reachable;
    const nodeHealthy = nodeVersion.reachable && nodeHeight.reachable &&
      nodeHeight.httpStatus !== null && nodeHeight.httpStatus >= 200 &&
      nodeHeight.httpStatus < 300;

    const pluginResults = Object.values(pluginChecks);
    const pluginReachable = pluginResults.some((check) => check.reachable);
    const pluginHealthy = entry.adapter === "agentshield"
      ? pluginResults.every((check) =>
          check.reachable &&
          check.httpStatus !== null &&
          check.httpStatus >= 200 &&
          check.httpStatus < 300
        )
      : pluginReachable;

    const nodeStatus = nodeHealthy
      ? "online"
      : nodeReachable ? "partial" : "offline";

    const pluginStatus = pluginHealthy
      ? "online"
      : pluginReachable ? "partial" : "offline";

    const overallStatus = nodeHealthy && pluginHealthy
      ? "online"
      : nodeReachable || pluginReachable ? "partial" : "offline";

    return res.json({
      ok: true,
      data: {
        appchain: {
          id: entry.id,
          name: entry.name,
          adapter: entry.adapter,
          chainId: entry.chainId,
          networkId: entry.networkId,
        },
        status: overallStatus,
        node: {
          status: nodeStatus,
          version: nodeVersion,
          height: nodeHeight,
        },
        plugin: {
          status: pluginStatus,
          adapter: entry.adapter,
          checks: pluginChecks,
        },
        checkedAt: new Date().toISOString(),
      },
    });
  } catch {
    return res.status(500).json({
      ok: false,
      error: "Unable to monitor this appchain.",
    });
  }
});

router.get("/", async (_req, res) => {
  try {
    const entries = await readRegistry();
    return res.json({ ok: true, data: entries, count: entries.length });
  } catch {
    return res.status(500).json({
      ok: false,
      error: "Unable to read the appchain registry.",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const validated = validatePayload(req.body);

    if (!validated.data) {
      return res.status(400).json({
        ok: false,
        error: validated.error,
      });
    }

    const entries = await readRegistry();
    const now = new Date().toISOString();

    const entry: Appchain = {
      id: randomUUID(),
      ...validated.data,
      createdAt: now,
      updatedAt: now,
    };

    entries.push(entry);
    await saveRegistry(entries);

    return res.status(201).json({ ok: true, data: entry });
  } catch {
    return res.status(500).json({
      ok: false,
      error: "Unable to register this appchain.",
    });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const entries = await readRegistry();
    const index = entries.findIndex((entry) => entry.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        ok: false,
        error: "Appchain not found.",
      });
    }

    const validated = validatePayload(req.body);

    if (!validated.data) {
      return res.status(400).json({
        ok: false,
        error: validated.error,
      });
    }

    const updated: Appchain = {
      ...entries[index],
      ...validated.data,
      updatedAt: new Date().toISOString(),
    };

    entries[index] = updated;
    await saveRegistry(entries);

    return res.json({ ok: true, data: updated });
  } catch {
    return res.status(500).json({
      ok: false,
      error: "Unable to update this appchain.",
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const entries = await readRegistry();
    const remaining = entries.filter((entry) => entry.id !== req.params.id);

    if (remaining.length === entries.length) {
      return res.status(404).json({
        ok: false,
        error: "Appchain not found.",
      });
    }

    await saveRegistry(remaining);

    return res.json({
      ok: true,
      message: "Appchain removed.",
    });
  } catch {
    return res.status(500).json({
      ok: false,
      error: "Unable to remove this appchain.",
    });
  }
});

export function createAppchainRegistryRouter() {
  return router;
}
