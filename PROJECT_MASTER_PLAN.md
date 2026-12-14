# CANOPY BUILDER DESK & AGENTSHIELD
## Master Project Plan

Last updated: 13 December 2026

---

# PROJECT 1: CANOPY BUILDER DESK

## Vision
Build a comprehensive developer dashboard and toolkit for the Canopy blockchain ecosystem.

The goal is to make it easier for developers to monitor the network, inspect transactions, understand failures, explore applications, test integrations and build Canopy applications.

## Core Modules

### 1. Network
- Node connection and health status.
- Current block height.
- Latest blocks.
- Block progression.
- RPC latency.
- Network activity.
- Clear connection and error indicators.

### 2. Fix a Tx
- Search using a transaction hash.
- Inspect transaction details.
- Determine actual transaction success or failure.
- Inspect failure reasons and available logs.
- Explain errors in understandable language.
- Suggest possible corrective actions.
- Never treat a returned transaction hash as proof of success.

### 3. Apps
- Canopy application directory.
- Application information.
- Developer or team information where available.
- Application links.
- Deployment status where verifiable.
- Transaction activity.

### 4. Faucet
- Test CNPY requests.
- Request limits and eligibility.
- Use only officially authorised faucet mechanisms.
- Clear request status and error reporting.

### 5. Start
- Developer setup instructions.
- Ready-to-use templates.
- Code examples.
- Application development guidance.
- Deployment instructions.

### 6. Changes
- Canopy releases.
- SDK updates.
- Plugin updates.
- Breaking changes.
- Developer-relevant announcements.

## Additional Developer Tools
- Application Inspector.
- API Playground.
- Plugin diagnostics.
- Transaction testing.
- Application state inspection.
- Developer documentation.
- Integration testing tools.

## Initial Demonstration
The first demonstration should establish:
1. Working Network module.
2. Working Fix a Tx module.

This initial demonstration does not reduce or replace the full product scope.

## Technical Architecture
- Frontend: React and TypeScript.
- Build tool: Vite.
- Styling: Tailwind CSS.
- Backend: Node.js, TypeScript and Express.
- Blockchain integration: Official Canopy RPC and SDK interfaces.
- Protobuf support where required.
- Version control: Git and GitHub.
- Frontend deployment: Vercel is the intended option.
- Backend deployment: A host that can reliably reach the Canopy RPC.

The initial product is primarily a read-only developer dashboard. It does not require its own Canopy plugin for the initial MVP.

All RPC endpoints, request formats and response structures must be verified against the official Canopy source or documentation before implementation.

Do not invent endpoints or assume undocumented request formats.

## Canopy Node Environment
Official source repository:
https://github.com/canopy-network/canopy

Latest source built during initial setup:
v0.1.34+beta

Existing installed node:
v0.1.18+beta

Existing node data directory:
~/.canopy

Verified backup:
~/canopy-backups/canopy-before-upgrade-20261213-033324.tar.gz

Isolated test copy:
~/canopy-upgrade-test

The existing node binary and original data must not be overwritten or deleted without a verified upgrade and recovery procedure.

Node upgrade requirements:
- Verify database compatibility.
- Check official migration and network upgrade requirements.
- Preserve validator identity and configuration.
- Test startup and synchronization safely.
- Never run duplicate validator identities on the live network.

## Development Rules
- Use the fresh official Canopy source as the technical authority.
- Do not depend on previous project code as the source of truth.
- Preserve working code unless a change is justified.
- Verify each development step.
- Include clear build and test success/failure output.
- Keep TypeScript throughout the application where practical.
- Do not claim a feature works without test evidence.
- Keep a record of completed and pending features.

---

# PROJECT 2: AGENTSHIELD

## Vision
Build a financial permission and allowance system for AI agents on Canopy.

Tagline:
"Give an AI agent a budget, not your wallet."

An owner should be able to fund a controlled application balance and grant an AI agent limited spending permissions without giving that agent unrestricted access to the owner's wallet.

## Core Transaction Types
- register_agent
- deposit
- set_allowance
- spend
- revoke

These names are the planned transaction concepts. Their final implementation must follow verified Canopy plugin and transaction conventions.

## Core Capabilities
- Agent registration.
- Owner-controlled deposits.
- Spending allowances.
- Per-transaction spending limits.
- Daily spending limits.
- Allowance expiry.
- Permission revocation.
- Spending history.
- Fund recovery.

## Security Requirements
- Enforce spending permissions inside the application.
- Agents must not receive unrestricted owner wallet access.
- Use block heights for expiry and daily limits where appropriate.
- Make block-time assumptions configurable.
- Prevent duplicate and replayed spending requests.
- Validate balances and allowances before spending.
- Provide a secure fund recovery mechanism.
- Test failed payments and edge cases.
- Complete a security review before handling real funds.

## Planned Records
- Agent.
- Allowance.
- Deposit.
- Spending.

## Planned Tests
- Agent registration.
- Deposit.
- Allowance creation.
- Valid spending.
- Spending above the transaction limit.
- Spending above the daily limit.
- Expired allowance.
- Revoked allowance.
- Fund recovery.
- Duplicate requests.
- Replay attempts.
- Failed payment handling.

## Technical Direction
- Canopy blockchain application/plugin.
- TypeScript preferred throughout.
- Verify official Canopy plugin, signing, transaction and payout requirements before implementation.
- Do not assume TypeScript can securely perform every required custody or payout operation without verification.

---

# RELATIONSHIP BETWEEN THE PROJECTS

Builder Desk comes first.

AgentShield comes later.

Builder Desk may eventually provide inspection and diagnostic tools for AgentShield, but AgentShield must independently enforce its financial permissions and security rules.

Builder Desk must never be treated as the security layer protecting AgentShield funds.

---

# DEVELOPMENT PRINCIPLES

1. Preserve the complete scope of both projects.
2. Build and verify one feature at a time.
3. Use official Canopy source as the technical authority.
4. Maintain backups before risky changes.
5. Document important technical decisions.
6. Record successful tests and known limitations.
7. Do not silently remove planned features.
8. Update the progress checkpoint after significant work.
