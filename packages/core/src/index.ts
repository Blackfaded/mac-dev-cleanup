import { AndroidModule } from './modules/android.js';
import { BunModule } from './modules/bun.js';
import { DenoModule } from './modules/deno.js';
import { DockerModule } from './modules/docker.js';
import { GradleModule } from './modules/gradle.js';
import { HomebrewModule } from './modules/homebrew.js';
import { type NodeProjectOptions, NodeProjectsModule } from './modules/node-projects.js';
import { NpmModule } from './modules/npm.js';
import { NvmModule } from './modules/nvm.js';
import { OllamaModule } from './modules/ollama.js';
import { OpenCodeModule } from './modules/opencode.js';
import { PlaywrightModule } from './modules/playwright.js';
import { PnpmModule } from './modules/pnpm.js';
import { PulumiModule } from './modules/pulumi.js';
import { PuppeteerModule } from './modules/puppeteer.js';
import { IosSimulatorRuntimeModule } from './modules/simruntime.js';
import { IosSimulatorModule } from './modules/simtarget.js';
import { VsCodeModule } from './modules/vscode.js';
import { XcodeModule } from './modules/xcode.js';
import { YarnModule } from './modules/yarn.js';
import type { CleanupModule, SizedTarget, TargetGroup } from './types.js';

export { availableDiskSpace } from './lib/disk.js';
export { formatSize } from './lib/size.js';
export {
  DEFAULT_SEARCH_DEPTH,
  type NodeProjectOptions,
  validateSearchDepth,
} from './modules/node-projects.js';
export type { SizedTarget, TargetGroup } from './types.js';

type ModuleGroup = { label: string; modules: CleanupModule[] };

async function collectModuleTargets(module: CleanupModule): Promise<SizedTarget[]> {
  const targets = await module.getTargets();
  return Promise.all(
    targets.map(async (target) => {
      const bytes = await target.size?.();
      return { ...target, bytes: Number.isFinite(bytes) ? bytes : undefined };
    }),
  );
}

async function collectGroup({ label, modules }: ModuleGroup): Promise<TargetGroup> {
  const moduleTargets = await Promise.all(modules.map(collectModuleTargets));
  const targets = moduleTargets.flat();
  targets.sort((a, b) => (b.bytes ?? -1) - (a.bytes ?? -1) || a.name.localeCompare(b.name));
  return { label, targets };
}

export function scanCleanupTargets(options: NodeProjectOptions = {}): Promise<TargetGroup[]> {
  const moduleGroups: ModuleGroup[] = [
    { label: 'Node.js projects', modules: [new NodeProjectsModule(options)] },
    {
      label: 'JavaScript tools',
      modules: [
        new NpmModule(),
        new YarnModule(),
        new PnpmModule(),
        new NvmModule(),
        new BunModule(),
        new DenoModule(),
      ],
    },
    {
      label: 'Build tools',
      modules: [new GradleModule(), new XcodeModule()],
    },
    {
      label: 'Simulators and devices',
      modules: [new IosSimulatorModule(), new IosSimulatorRuntimeModule(), new AndroidModule()],
    },
    { label: 'Containers', modules: [new DockerModule()] },
    { label: 'Local AI', modules: [new OllamaModule()] },
    {
      label: 'Other tools',
      modules: [
        new PulumiModule(),
        new PuppeteerModule(),
        new OpenCodeModule(),
        new HomebrewModule(),
        new PlaywrightModule(),
        new VsCodeModule(),
      ],
    },
  ];
  return Promise.all(moduleGroups.map(collectGroup));
}
