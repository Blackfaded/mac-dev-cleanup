import { join } from 'node:path';

import { exists, home, removeAllowedDirectory } from '../lib/filesystem.js';
import { directorySize } from '../lib/size.js';
import type { CleanupModule, CleanupTarget } from '../types.js';

const path = join(home, 'Library', 'Caches', 'Homebrew');

export class HomebrewModule implements CleanupModule {
  readonly id = 'homebrew';

  async getTargets(): Promise<CleanupTarget[]> {
    if (!(await exists(path))) {
      return [];
    }

    return [
      {
        id: 'homebrew-cache',
        name: 'Homebrew download cache',
        paths: [path],
        description: "Downloaded archives and metadata in Homebrew's default macOS cache.",
        consequence:
          'Finish Homebrew operations first. Downloads will be fetched again; installed formulae and casks remain.',
        size: () => directorySize(path),
        clean: () => removeAllowedDirectory(path),
      },
    ];
  }
}
