# Architecture Overview

## Design Goals

- Keep operator key material out of the frontend.
- Support chain onboarding via configuration, not code branching.
- Separate UI concerns from domain and transport logic.

## Layers

### `components/`

- Presentation-only UI components.
- No direct API calls.
- Interacts through hooks in `core/`.

### `core/account/`

- Wallet session and chain selection orchestration.
- Authz grant checks and balance queries.
- Zustand stores isolate wallet and client lifecycle.

### `core/clients/`

- RPC/REST client management.
- Endpoint health checks, fallback, and manual override.
- Handles transport-level failure recovery.

### `core/proposal/`

- Governance proposal and vote status query logic.
- Proposal domain types and transformation into UI shape.

### `core/vote/`

- Chain-type-specific vote execution flow.
- Shared mutation invalidation and signing utilities.
- Uses Authz `MsgExec` for delegated voting.

### `config/`

- `chains.json`: source of truth for chain metadata.
- `config.ts`: runtime validation + typed config loading.

## Query Strategy

- Query keys are centralized in `src/core/queryKeys.ts`.
- All read/write flows use shared keys for stable cache behavior.
- Mutation handlers invalidate only affected slices of cache.

## Extending the System

1. Add chain metadata to `src/config/chains.json`.
2. Ensure `chainType` maps to an existing vote flow.
3. Verify endpoints and authz grant address mapping.
4. Run `npm run quality` and `npm run build`.
