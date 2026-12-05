import { relative } from 'node:path';

import { home, projectDirectory, removeAllowedDirectory } from '../lib/filesystem.js';
import { findNodeProjectRoots, findProjectCleanupDirectories } from '../lib/projects.js';
import { directorySize } from '../lib/size.js';
import type { CleanupModule, CleanupTarget } from '../types.js';

export const DEFAULT_SEARCH_DEPTH = 5;

export type NodeProjectOptions = {
  projectDirectories?: string[];
  searchDepth?: number;
};

export function validateSearchDepth(depth: number): number {
  if (!Number.isInteger(depth) || depth < 1) {
    throw new Error('Search depth must be a positive integer.');
  }
  return depth;
}

export class NodeProjectsModule implements CleanupModule {
  readonly id = 'node-projects';

  constructor(private readonly options: NodeProjectOptions = {}) {}

  async getTargets(): Promise<CleanupTarget[]> {
    const { projectDirectories: directories = [], searchDepth = DEFAULT_SEARCH_DEPTH } =
      this.options;
    validateSearchDepth(searchDepth);
    const projectDirectories = [...new Set(await Promise.all(directories.map(projectDirectory)))];
    if (projectDirectories.length === 0) {
      return [];
    }

    const projectRoots = await findNodeProjectRoots(projectDirectories, searchDepth);

    const targets = await Promise.all(
      projectRoots.map(async (projectRoot) => {
        const paths = await findProjectCleanupDirectories(projectRoot);
        return {
          id: `node-project-${projectRoot}`,
          name: `Node.js project: ${relative(home, projectRoot)}`,
          paths,
          description: 'Project dependencies and Nx or Turborepo caches in this project tree.',
          consequence: 'Dependencies must be reinstalled and build caches will be recreated.',
          size: async () =>
            (await Promise.all(paths.map(directorySize))).reduce(
              (total, bytes) => total + bytes,
              0,
            ),
          clean: async () => {
            for (const path of paths) {
              await removeAllowedDirectory(path);
            }
          },
        };
      }),
    );

    return targets.filter((target) => target.paths.length > 0);
  }
}
