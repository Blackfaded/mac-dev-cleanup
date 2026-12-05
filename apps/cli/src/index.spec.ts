import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { expect, onTestFinished, test } from 'vitest';

const exec = promisify(execFile);

function runCli(home: string, args: string[] = []) {
  return exec(process.execPath, ['--import', 'tsx', 'src/index.ts', ...args], {
    env: { ...process.env, HOME: home, PATH: home, NO_COLOR: '1' },
    timeout: 10000,
  });
}

test('the non-interactive CLI scans only opted-in projects and removes nothing', async () => {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'mac-dev-cleanup-cli-')));
  onTestFinished(() => rm(home, { recursive: true, force: true }));
  const cacheDirectory = join(home, 'Library/Caches/deno');
  await mkdir(cacheDirectory, { recursive: true });
  const cacheFile = join(cacheDirectory, 'keep.txt');
  await writeFile(cacheFile, 'fixture');

  const projectFiles = [];
  for (const project of ['Code/first', 'Clients/second']) {
    const root = join(home, project);
    await mkdir(join(root, 'node_modules'), { recursive: true });
    await writeFile(join(root, 'package.json'), '{}');
    const file = join(root, 'node_modules/keep.txt');
    await writeFile(file, 'fixture');
    projectFiles.push(file);
  }

  const { stdout } = await runCli(home);
  assert.match(stdout, /1 cleanup candidate found/);
  assert.match(stdout, /Deno cache/);
  assert.match(stdout, /Run in an interactive terminal.*Nothing was removed/);

  const scan = await runCli(home, [
    '--nodejs-project-dir',
    join(home, 'Code'),
    '--nodejs-project-dir',
    join(home, 'Clients'),
    '--search-depth',
    '1',
  ]);
  assert.match(scan.stdout, /3 cleanup candidates found/);
  assert.match(scan.stdout, /Node\.js project: Code\/first/);
  assert.match(scan.stdout, /Node\.js project: Clients\/second/);

  for (const path of [cacheFile, ...projectFiles]) {
    assert.equal(await readFile(path, 'utf8'), 'fixture');
  }

  await expect(runCli(home, ['--search-depth', '0'])).rejects.toMatchObject({
    code: 1,
    stderr: expect.stringContaining('Search depth must be a positive integer.'),
  });
});
