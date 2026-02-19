# Vote App (Cosmos SDK Authz Governance)

This is a multi-chain governance voting client built on Cosmos SDK `authz`.

The core idea is simple:

- You can vote from the web **without exposing or using the operator private key directly**.
- You can add or update supported chains freely through a JSON config.

## Preview

![Vote App Overview](docs/images/vote-app-overview.png)

## Why This Project

- **Safer operations**: Voting is executed with delegated permissions (`MsgExec` + `MsgVote`), not with operator key custody in the app.
- **Chain extensibility**: Add new chains by editing `src/config/chains.json`.
- **Resilience**: RPC/REST health checks and fallback logic improve endpoint reliability.

## Key Features

- Authz-based governance voting
  - Grantee wallet votes on behalf of operator after grant setup
  - Supports chain-specific vote flows (Base, Ethermint, Injective, Initia)
- Wallet integration
  - Keplr connect/disconnect
  - Address copy and wallet balance display
- Proposal and vote status
  - Fetches voting-period proposals across configured chains
  - Displays current vote status per proposal
- Chain and endpoint controls
  - Chain selector UI
  - RPC/REST status display, override, and reset

## How Authz Voting Works

1. Operator account (granter) delegates `MsgVote` permission to user wallet (grantee).
2. The app fetches active governance proposals.
3. On vote action, the app wraps `MsgVote` inside `MsgExec`.
4. The chain verifies authz grant and applies the vote with delegated authority.

The app uses delegated authority for execution, while the operator private key is never handled by the frontend.

## Chain Configuration

Chain data is defined in:

- `src/config/chains.json`

Runtime validation and typed loading are handled in:

- `src/config/config.ts`

### Required Fields

- `name`
- `denom`
- `decimal`
- `rpc` (string array, at least one)
- `rest` (string array, at least one)
- `image`
- `ticker`
- `validatorAddress`
- `operatorAddress`
- `scanner`
- `proposalLink`
- `chainType` (`BaseAccount` | `EthermintAccount` | `InjectiveAccount` | `InitiaAccount`)

### Example

```json
{
  "example-chain-1": {
    "name": "Example",
    "denom": "ucoin",
    "decimal": 6,
    "rpc": ["https://rpc.example.com"],
    "rest": ["https://rest.example.com"],
    "image": "/chains/example.png",
    "ticker": "EXM",
    "validatorAddress": "examplevaloper1...",
    "operatorAddress": "example1...",
    "scanner": "https://scan.example.com/tx/",
    "proposalLink": "https://scan.example.com/proposals/",
    "chainType": "BaseAccount"
  }
}
```

## Project Structure

```text
src/
  components/        # UI components (wallet, chain, proposals, layout)
  config/            # chains.json and validated config loader
  core/
    account/         # wallet/account/chain selection logic
    clients/         # RPC/REST clients, health check, fallback
    proposal/        # proposal and vote-status queries
    vote/            # chain-specific voting mutations
    toast/           # tx success/error feedback
  pages/             # Next.js Pages Router
  styles/            # global styles
  util/              # helpers
```

## Tech Stack

- Next.js 14 (Pages Router)
- TypeScript
- TanStack Query
- Zustand
- Tailwind CSS
- CosmJS / Injective SDK
- Keplr Wallet

## Engineering Standards

- Architecture notes: `docs/ARCHITECTURE.md`
- Unified quality gate: `npm run quality`

## Local Development

### Requirements

- Node.js 18+
- npm
- Keplr browser extension

### Run

```bash
npm install
npm run dev
```

### Quality Checks

```bash
npm run lint
npx tsc --noEmit
npm test -- --runInBand
```

## Operational Notes

- Voting requires a valid authz grant for the connected wallet.
- `operatorAddress` must match the granting account used in authz setup.
- For production, monitor endpoint availability and keep fallback endpoints updated.
