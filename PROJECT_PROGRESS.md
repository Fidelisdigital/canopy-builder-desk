# CANOPY BUILDER DESK & AGENTSHIELD
## Development Progress Checkpoint

Last updated: 15 December 2026

---

## 1. CURRENT STATUS

Project: Canopy Builder Desk
Status: Core workspace implemented. Final cleanup and verification in progress.

Next project: AgentShield
Status: Planned. Development has not started.

The Builder Desk has progressed beyond its original foundation stage. The current application includes network monitoring, block inspection, transaction diagnostics, wallet account and balance lookup, transaction preparation and submission interfaces, application directory, plugin diagnostics, state inspection, and a read-only API Playground.

## 2. IMPLEMENTED BUILDER DESK MODULES

### Network
- Live node height and version queries.
- Periodic network refresh.
- Recent block listing.
- Block detail inspection.
- Block transaction query and pagination.
- Block event inspection.
- Header and transaction-query discrepancy warning.
- Peer, consensus and resource monitoring remain limited pending secured admin RPC access.

### Fix a Tx
- Transaction lookup by hash.
- Committed and pending status presentation where supplied by the node.
- Failed transaction cache query.
- Clear distinction between an unsuccessful lookup and proof of transaction failure.
- Historical log-based failure explanations remain pending.

### Transaction Workbench
- Local keystore account listing.
- Account balance lookup.
- Fee parameter retrieval.
- Recipient, amount, fee and memo validation.
- Transaction preparation through the local node admin interface.
- Separate broadcast action with user confirmation.
- Signing and broadcast have not been verified with a controlled test wallet.
- Do not use real funds for acceptance testing.

### Apps
- Application directory.
- Search and filtering.
- Application detail inspector.
- HeirGuard and Proof of Help Network entries.
- Deployment and ownership verification remain pending.

### Plugin Diagnostics
- Plugin RPC connectivity checks.
- Runtime and log evidence display.
- Diagnostics do not execute transaction callbacks.
- CheckTx and DeliverTx callback verification remains pending.

### State Inspector
- Read-only account balance and state lookup.

### API Playground
- Configurable read-only request interface.
- Approved endpoint allowlist.
- Wallet signing, transaction submission and admin operations are excluded.

### Other workspace sections
- Application Studio: informational interface; automated scaffolding and deployment are not connected.
- Plugin Workbench: informational interface linked to diagnostics.
- Faucet: distribution is not configured.
- Start and Changes: documentation sections.

## 3. BACKEND AND SECURITY

Backend directory: server/
API port: 8081
Local Canopy RPC: http://127.0.0.1:50002
Plugin RPC: http://127.0.0.1:50010

Implemented backend protections include:
- Helmet security headers.
- CORS configuration.
- JSON request body size limit.
- General API rate limiting.
- Additional wallet and transaction submission rate limits.
- Wallet request validation.
- Read-only API Playground allowlist.
- RPC request timeout.
- Localhost backend binding.

Previously verified:
- Backend TypeScript typecheck passed.
- API health endpoint returned HTTP 200.
- Invalid wallet recipient was rejected.
- Empty transaction submission was rejected.

These checks do not constitute a full security audit.

## 4. NODE AND SOURCE

Official Canopy source:
https://github.com/canopy-network/canopy

Source version previously compiled: v0.1.34+beta.

Original node data directory: ~/.canopy

The original node data and prior backups must remain preserved. Do not overwrite the original node binary or data directory without a separately verified upgrade procedure.

## 5. REMAINING BUILDER DESK ACCEPTANCE WORK

1. Resolve all frontend ESLint and TypeScript errors.
2. Run the frontend production build.
3. Run backend typecheck and security checks.
4. Verify the application in the browser.
5. Test wallet signing only with a controlled test wallet and no real funds.
6. Verify transaction callback behavior in a controlled plugin test.
7. Review Git changes and remove only temporary files that are confirmed unnecessary.
8. Freeze the Builder Desk scope after verification.

Do not claim wallet signing, broadcast, or plugin callback testing is complete until those tests have actually passed.

## 6. AGENTSHIELD

Planned transaction concepts:
- register_agent
- deposit
- set_allowance
- spend
- revoke

Planned security requirements:
- Controlled application balances.
- Transaction and daily spending limits.
- Expiry and revocation.
- Duplicate and replay protection.
- Fund recovery.
- Security testing before real funds.

AgentShield development begins after the Builder Desk acceptance checklist is closed.

## 7. DEVELOPMENT RULES

- Use official Canopy source as the technical authority.
- Preserve working code and existing backups.
- Verify interfaces before implementation.
- Do not invent RPC endpoints or request formats.
- Use TypeScript where practical.
- Keep read-only and transaction execution capabilities clearly separated.
- Never test with real funds.
- Update this checkpoint after verified milestones.
