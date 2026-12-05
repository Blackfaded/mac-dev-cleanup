# mac-cleanup coding guidelines

## Git and existing work

- Never commit code. The user handles commits. Only stage files when explicitly asked.
- Read the current files and check the worktree before editing. Respect staged, unstaged and untracked work.

## Structure and commands

- `apps/cli` owns flags, terminal interaction, and npm packaging.
- `packages/core` owns discovery, size estimates, and cleanup actions. Export shared APIs from the package index. Keep discovery read-only.
- Use Node.js 26 and Yarn Classic 1.22.22. Run `yarn ts-check`, `yarn lint`, `yarn format:check`, and `yarn test` from the root for all workspaces, or from a workspace for targeted checks. Run `yarn dev` and `yarn build` from `apps/cli`.

## Style and tests

- Use one `const` or `let` per declaration and avoid nested ternaries. Use Biome's import groups: built-ins, external packages, `@mac-cleanup/*`, then relative imports.
- Co-locate tests with logic as `*.spec.ts`. Test observable behavior and boundary cases using temporary home directories and fake tools for cleanup tests.
