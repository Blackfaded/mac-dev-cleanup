import { testDirectoryCleanup } from '../test/cleanup-cases.js';

testDirectoryCleanup({
  module: 'gradle',
  className: 'GradleModule',
  targets: { 'gradle-cache': '.gradle/caches' },
  preserved: ['.gradle/init.d', '.gradle/wrapper/dists'],
});
