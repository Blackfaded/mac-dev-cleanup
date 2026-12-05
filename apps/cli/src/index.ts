#!/usr/bin/env node

import { createRequire } from 'node:module';

import { Command } from 'commander';

import {
  availableDiskSpace,
  DEFAULT_SEARCH_DEPTH,
  formatSize,
  scanCleanupTargets,
  validateSearchDepth,
} from '@mac-cleanup/core';

import * as terminal from './terminal.js';

const { version }: { version: string } = createRequire(import.meta.url)('../package.json');

const program = new Command()
  .name('mac-dev-cleanup')
  .version(version)
  .description('Conservative cleanup for macOS developer-tool caches and generated data.')
  .addHelpText(
    'after',
    '\nSafety: Node.js project discovery is limited to supplied directories. Only selected cleanup targets can be changed.',
  )
  .option(
    '--nodejs-project-dir <path>',
    'Directory to scan for Node.js project roots; repeat for multiple directories',
    (value, previous: string[] = []) => [...previous, value],
  )
  .option(
    '--search-depth <number>',
    'Maximum directory depth to search for Node.js project roots',
    (value) => validateSearchDepth(Number(value)),
    DEFAULT_SEARCH_DEPTH,
  );

async function cleanup(): Promise<void> {
  terminal.printHeader(await availableDiskSpace());

  const { nodejsProjectDir, searchDepth } = program.opts<{
    nodejsProjectDir?: string[];
    searchDepth: number;
  }>();
  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const groups = await terminal.withScanSpinner(interactive, () =>
    scanCleanupTargets({ projectDirectories: nodejsProjectDir, searchDepth }),
  );
  const targets = groups.flatMap((group) => group.targets);
  terminal.printScanSummary(targets.length);

  if (targets.length === 0) {
    console.log('Nothing was removed.');
    return;
  }

  const selectedIds = await terminal.selectTargetIds(groups, interactive);
  if (selectedIds === undefined) {
    return;
  }
  const ids = new Set(selectedIds);
  const selected = targets.filter((target) => ids.has(target.id));
  if (selected.length === 0) {
    console.log('Nothing selected. Nothing was removed.');
    return;
  }

  if (!(await terminal.confirmCleanup(selected))) {
    console.log('Cancelled. Nothing was removed.');
    return;
  }

  for (const target of selected) {
    try {
      await target.clean();
      terminal.printCleaned(target.name);
    } catch (error) {
      terminal.printError(error, target.name);
    }
  }
  console.log(`\nAvailable disk space after cleanup: ${formatSize(await availableDiskSpace())}`);
}

try {
  program.action(cleanup);
  await program.parseAsync();
} catch (error) {
  if (error instanceof Error && error.name === 'ExitPromptError') {
    console.log('\nCancelled. Nothing was removed.');
  } else {
    terminal.printError(error);
    process.exitCode = 1;
  }
}
