import { testDirectoryCleanup } from '../test/cleanup-cases.js';

testDirectoryCleanup({
  module: 'nvm',
  className: 'NvmModule',
  targets: { 'nvm-cache': '.nvm/cache' },
  preserved: ['.nvm/versions/node'],
});
