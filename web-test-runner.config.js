import { playwrightLauncher } from '@web/test-runner-playwright';
import { esbuildPlugin } from '@web/dev-server-esbuild';

const tsExtensionResolver = {
  name: 'resolve-ts-from-js',
  resolveImport({ source, context }) {
    const importer = context?.path ?? '';
    const fromOurSource = !importer.includes('/node_modules/');
    return fromOurSource && source.startsWith('.') && source.endsWith('.js')
      ? `${source.slice(0, -3)}.ts`
      : undefined;
  },
};

export default {
  files: 'src/*.test.ts',
  nodeResolve: true,
  plugins: [
    tsExtensionResolver,
    esbuildPlugin({ ts: true, target: 'esnext', tsconfig: './tsconfig.test.json' }),
  ],
  browsers: [playwrightLauncher({ product: 'chromium' })],
  testFramework: { config: { timeout: 3000 } },
};
