# Canopy Builder Desk (CBD)

A developer workspace for [Canopy](https://github.com/canopy-network/canopy) builders: inspect a node, investigate transactions, diagnose plugins and test read-only RPC calls from one web interface instead of juggling terminals and curl commands.

> **Status: working prototype.** The read-only tools below were exercised against a local Canopy node (`v0.1.18+beta`). Wallet signing and broadcasting are **not** yet verified end-to-end. See [Status](#status).

## What it does

| Page | Purpose | Status |
| --- | --- | --- |
| Network | Node version, height, RPC latency, latest blocks, block inspector with header and events (15 s auto-refresh) | Working |
| Fix a Tx | Look up a transaction by hash; failed-transaction cache query. "Not found" is never reported as "failed" | Basic lookup working |
| Plugin Diagnostics | Plugin RPC reachability, process check, FSM handshake and BeginBlock/EndBlock evidence from the plugin log | Working; CheckTx/DeliverTx show "not observed" until a transaction runs |
| API Playground | Allowlisted, read-only RPC requests through the backend; wallet, submit and admin calls are blocked | Working |
| State Inspector | Read-only account lookup by address | Basic |
| Apps | Directory of Canopy projects (developer-reported, not independently verified) | Working |
| Transaction Workbench | Prepare (sign) and separately broadcast a send transaction | **Unverified end-to-end. Do not use real funds** |
| Application Studio, Plugin Workbench, Faucet | Placeholders for planned features | Planned |

## Architecture

```text
Browser -> React + Vite client (:5173) -> Express API (:8081, localhost only)
                                              |-> Canopy RPC        (default 127.0.0.1:50002)
                                              |-> Canopy admin RPC  (default 127.0.0.1:50003, backend only)
                                              |-> Plugin RPC        (default 127.0.0.1:50010)
```

- `client/`: React 19, TypeScript, Vite, Tailwind CSS 4
- `server/`: Node.js, Express 5, TypeScript; Helmet, CORS, rate limits, request-size limit, RPC timeouts

## Run locally

Requirements: Node.js 20+, a running Canopy node and plugin.

Backend:

```bash
cd server
npm ci
npm run dev
```

Backend health check: `http://127.0.0.1:8081/api/health`

Frontend, in a second terminal:

```bash
cd client
npm ci
npm run dev
```

Frontend: `http://localhost:5173`

## Environment variables

Optional backend environment variables can be placed in `server/.env`, which is git-ignored.

| Variable | Default |
| --- | --- |
| `PORT` | `8081` |
| `CANOPY_RPC_URL` | `http://127.0.0.1:50002` |
| `CANOPY_ADMIN_URL` | `http://127.0.0.1:50003` |
| `PLUGIN_RPC_URL` | `http://127.0.0.1:50010` |
| `PLUGIN_LOG_PATH` | `/tmp/plugin/go-plugin.log` |
| `CORS_ORIGIN` | `http://localhost:5173` |

## Checks

```bash
cd server && npm run typecheck
cd client && npm run build
```

## Security notes

- The backend binds to `127.0.0.1` only. Do not expose it publicly without adding authentication.
- Admin RPC is reached only from the backend and is never proxied by the API Playground.
- Never commit `.env` files, keystores, private keys or seed phrases.
- This is not a security-audited project.

## Status

- Verified against a local node: version, height, blocks, block events, plugin handshake and block callbacks.
- Not verified: signing and broadcasting, CheckTx/DeliverTx callback diagnostics, compatibility with Canopy `v0.1.34+beta`.
- Known debt: ESLint reports explicit-`any` errors and two React effect warnings.
- Peers, consensus and resource metrics are disabled until admin RPC access is secured.

## Roadmap

1. Verify the wallet flow with a disposable test wallet.
2. Richer failure explanations in Fix a Tx (CheckTx/DeliverTx).
3. Verified application metadata in the Apps directory.
4. Application Studio and Plugin Workbench.
5. **AgentShield**: a separate Canopy plugin that gives AI agents a spending budget instead of wallet access. CBD is intended as its debugging workbench.

## License

No license chosen yet.
