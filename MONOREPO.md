# KudosSwap Monorepo Guide

## How the monorepo works

### The three config files

**`pnpm-workspace.yaml`** — Tells pnpm which folders are packages. When you run `pnpm install` at the root, it links all packages together so they can import each other (e.g., `frontend` can use `@kudosswap/types`).

**`turbo.json`** — Defines the task pipeline. When you run `pnpm turbo run build`, Turbo:
1. Looks at all 6 workspace packages
2. Builds them in the right order (dependencies first via `"dependsOn": ["^build"]`)
3. Caches results — if nothing changed, it skips the work

**Root `package.json`** — Has shortcut scripts that call Turbo:

| Command | What it does |
|---------|-------------|
| `pnpm build` | Builds all packages in dependency order |
| `pnpm dev` | Starts all dev servers in parallel |
| `pnpm lint` | Lints all packages |
| `pnpm test` | Runs all tests |
| `pnpm clean` | Cleans build outputs |

### Package relationships

```
packages/types ──┐
packages/config ─┤── shared code, built first
                 │
contracts ───────┤
server ──────────┤── these can depend on types/config
frontend ────────┤
subgraph ────────┘
```

### Working in a specific package

```bash
# Install a dep in a specific workspace
pnpm --filter @kudosswap/frontend add react

# Run a script in one workspace
pnpm --filter @kudosswap/server dev

# Run build for just one package + its dependencies
pnpm turbo run build --filter=@kudosswap/frontend
```

### Day-to-day workflow

```bash
# Install all dependencies (run from root)
pnpm install

# Start everything for development
pnpm dev

# Run all tests
pnpm test

# Build everything (for CI or deploy)
pnpm build
```
