# Rhizome

Rhizome is a confidential impact bond platform built on iExec (TEE compute) and Arbitrum. NGOs encrypt evidence, investors fund tokenized bonds, and smart contracts release payouts only when a TEE audit verifies success.

## Repository layout

- `apps/web`: Next.js + Tailwind dashboard.
- `packages/contracts`: Foundry smart contracts (bond, oracle receivers, eligibility registry, hook).
- `packages/iexec-auditor`: Python TEE app for CSV impact audits.
- `packages/iexec-eligibility`: Python TEE app for investor eligibility checks.
- `packages/settlement-worker`: Node worker for automated settlement.

## Quick start

```bash
pnpm install
pnpm -C apps/web dev
```

## Contracts

```bash
forge build -C packages/contracts
forge test -C packages/contracts
```

## iExec apps

The auditor and eligibility apps expect protected data to be mounted in `/iexec_in` and will write `computed.json` to `/iexec_out`.

- Auditor CSV schema: `patient_id`, `vaccinated_at`, `clinic_id`
- Eligibility whitelist: one investor address per line

Build and push the Docker images, then set the `multiaddr` field inside each `iexec.json`.

Trigger a protected data computation from the CLI:

```bash
cp packages/iexec-auditor/.env.example packages/iexec-auditor/.env
pnpm -C packages/iexec-auditor trigger

cp packages/iexec-eligibility/.env.example packages/iexec-eligibility/.env
pnpm -C packages/iexec-eligibility trigger
```

## Settlement worker

Create `packages/settlement-worker/.env` using `.env.example`, then run:

```bash
pnpm -C packages/settlement-worker start
```

The worker watches `ImpactVerified` events and calls `distribute(projectId)` using the configured settlement key.
If `IEXEC_WEB3MAIL_KEY` and `WEB3MAIL_TO` are configured it will also send a Web3Mail impact report.

## Notes for production

- Replace the simplified ERC-1155 implementation with OpenZeppelin for full standard compliance.
- Replace the stub Uniswap v4 hook types with the official v4 core interfaces.
- Configure iExec hub addresses and callback authorizations for production deployments.
