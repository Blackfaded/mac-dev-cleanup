import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { test } from 'vitest';

import { evaluate, fixture, seed } from '../test/fixtures.js';

test('Node.js project cleanup removes dependencies and build caches only from the selected project', async (t) => {
  const home = await fixture(t);
  const project = join(home, 'project');
  const manifest = join(project, 'package.json');
  const workspaceManifest = join(project, 'packages/app/package.json');
  const sourceFile = await seed(project, 'src');
  const workspace = await seed(project, 'packages/app/src');
  await writeFile(manifest, '{}');
  await writeFile(workspaceManifest, '{}');
  const nxMetadata = await seed(project, '.nx/workspace-data');
  const dependencies = await seed(project, 'node_modules');
  const nestedDependencies = await seed(project, 'packages/app/node_modules');
  const nxCache = await seed(project, '.nx/cache');
  const turboCache = await seed(project, 'packages/app/.turbo/cache');

  const otherProject = join(home, 'other-project');
  const otherDependencies = await seed(otherProject, 'node_modules');
  await writeFile(join(otherProject, 'package.json'), '{}');

  await evaluate(
    home,
    `
		import assert from 'node:assert/strict';
		import { NodeProjectsModule } from './src/modules/node-projects.ts';

		assert.deepEqual(await new NodeProjectsModule().getTargets(), []);

		const project = ${JSON.stringify(project)};
		const targets = await new NodeProjectsModule({ projectDirectories: [project] }).getTargets();
		assert.deepEqual(targets.map(target => target.id), ['node-project-' + project]);
		assert.ok(await targets[0].size() > 0);
		await targets[0].clean();
		`,
  );

  for (const path of [dependencies, nestedDependencies, nxCache, turboCache]) {
    await assert.rejects(readFile(path), { code: 'ENOENT' });
  }
  for (const path of [sourceFile, workspace, nxMetadata, otherDependencies]) {
    assert.equal(await readFile(path, 'utf8'), 'fixture');
  }
  for (const path of [manifest, workspaceManifest]) {
    assert.equal(await readFile(path, 'utf8'), '{}');
  }
});
