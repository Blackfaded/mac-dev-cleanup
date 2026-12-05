<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Blackfaded/mac-dev-cleanup/main/docs/banner.png" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Blackfaded/mac-dev-cleanup/main/docs/banner-light.png" />
  <img alt="mac-dev-cleanup — an illustrated terminal showing cleanup targets and estimated sizes" src="https://raw.githubusercontent.com/Blackfaded/mac-dev-cleanup/main/docs/banner.png" width="1200" />
</picture>

[![npm version](https://img.shields.io/npm/v/mac-dev-cleanup)](https://www.npmjs.com/package/mac-dev-cleanup)
[![CI status](https://github.com/Blackfaded/mac-dev-cleanup/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Blackfaded/mac-dev-cleanup/actions/workflows/checks.yml?query=branch%3Amain)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/Blackfaded/mac-dev-cleanup/blob/main/LICENSE)

**mac-dev-cleanup** helps you free up disk space on macOS by reviewing and removing developer-tool caches, build artifacts, and more.

## Install the CLI

Requires **macOS** and **Node.js 26 or later**. Run in an interactive terminal:

```bash
npm install -g mac-dev-cleanup
mac-dev-cleanup
```

See the [CLI guide](apps/cli/README.md) for controls, supported cleanup targets, and opt-in Node.js project scanning.

## Development

Use Node.js 26 and Yarn Classic 1.22.22:

- [`apps/cli`](apps/cli) contains the `mac-dev-cleanup` command, terminal selection, confirmation, and npm package metadata.
- [`packages/core`](packages/core) is private and contains discovery, size estimates, and cleanup actions. The CLI build bundles it.

```bash
git clone https://github.com/Blackfaded/mac-dev-cleanup.git
cd mac-dev-cleanup
yarn install --frozen-lockfile
yarn ts-check
yarn lint
yarn format:check
yarn test
```

The root checks cover both workspaces. Run `yarn test:coverage` from the root for coverage, or run checks inside a workspace to target it individually. Use `yarn install:lefthook` from the root to enable the optional Git hooks. Before each commit, Lefthook checks formatting across the repo and runs lint and type checks based on the staged files. It also checks the commit message. Tests with coverage run in CI.

Run the CLI and its build from `apps/cli`:

```bash
cd apps/cli
yarn dev --help
yarn build
```

To add a cleanup module, implement [`CleanupModule`](https://github.com/Blackfaded/mac-dev-cleanup/blob/main/packages/core/src/types.ts) in `packages/core/src/modules/` and register it in the appropriate group in [`packages/core/src/index.ts`](https://github.com/Blackfaded/mac-dev-cleanup/blob/main/packages/core/src/index.ts). Keep discovery read-only and use unique module and target IDs.

Run `npm pack --dry-run` from `apps/cli` to inspect the npm package. The build output is `apps/cli/dist/`. See the [release instructions](https://github.com/Blackfaded/mac-dev-cleanup/blob/main/RELEASING.md) to publish from `main`.

## License

[MIT](https://github.com/Blackfaded/mac-dev-cleanup/blob/main/LICENSE).
