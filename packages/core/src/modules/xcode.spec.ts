import { testDirectoryCleanup } from '../test/cleanup-cases.js';

testDirectoryCleanup({
  module: 'xcode',
  className: 'XcodeModule',
  targets: { 'xcode-derived-data': 'Library/Developer/Xcode/DerivedData' },
  preserved: ['Library/Developer/Xcode/Archives'],
});
