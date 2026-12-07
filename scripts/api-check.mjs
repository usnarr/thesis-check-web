import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'api-check-'));
const generated = join(dir, 'schema.d.ts');
try {
  execFileSync(process.execPath, ['node_modules/openapi-typescript/bin/cli.js', 'openapi.json', '-o', generated], { stdio: 'ignore' });
  const same = readFileSync(generated, 'utf8') === readFileSync('src/api/schema.d.ts', 'utf8');
  if (!same) {
    console.error('src/api/schema.d.ts is out of date. Run `npm run api:generate`.');
    process.exit(1);
  }
  console.log('src/api/schema.d.ts matches openapi.json.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
