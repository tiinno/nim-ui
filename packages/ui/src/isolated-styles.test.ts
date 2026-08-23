import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const packageRoot = resolve(__dirname, '..');
function packagedFiles(tarballPath: string) {
  const tar = gunzipSync(readFileSync(tarballPath));
  const files = new Map<string, string>();

  for (let offset = 0; offset + 512 <= tar.length;) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;

    const readField = (start: number, length: number) => {
      const field = header.subarray(start, start + length);
      const end = field.indexOf(0);
      return new TextDecoder().decode(end === -1 ? field : field.subarray(0, end)).trim();
    };
    const name = readField(0, 100);
    const prefix = readField(345, 155);
    const size = Number.parseInt(readField(124, 12) || '0', 8);
    const type = readField(156, 1) || '0';
    const bodyStart = offset + 512;
    offset = bodyStart + Math.ceil(size / 512) * 512;

    if (!'xgLK5'.includes(type)) {
      files.set(prefix ? `${prefix}/${name}` : name, new TextDecoder().decode(tar.subarray(bodyStart, bodyStart + size)));
    }
  }

  return files;
}

describe('the isolated stylesheet package contract', () => {
  it('packs an opt-in scoped stylesheet without resets or global token names', () => {
    const output = join(tmpdir(), `nim-ui-isolated-styles-${randomUUID()}`);

    try {
      const command = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'pnpm';
      const buildArgs = process.platform === 'win32'
        ? ['/d', '/c', 'pnpm run build']
        : ['run', 'build'];
      const packDestination = output.replace(/\\/g, '/');
      const args = process.platform === 'win32'
        ? ['/d', '/c', `pnpm pack --pack-destination ${packDestination}`]
        : ['pack', '--pack-destination', packDestination];

      execFileSync(command, buildArgs, {
        cwd: packageRoot,
        stdio: 'pipe',
      });
      execFileSync(command, args, {
        cwd: packageRoot,
        stdio: 'pipe',
      });

      const tarball = readdirSync(output).find((file) => file.endsWith('.tgz'));
      expect(tarball, `Expected pnpm pack to create a tarball in ${output}.`).toBeDefined();

      const files = packagedFiles(join(output, tarball ?? basename(output)));
      const manifest = JSON.parse(files.get('package/package.json') ?? '{}');
      const stylesheet = files.get('package/dist/styles-isolated.css') ?? '';

      expect(manifest.exports?.['./styles/isolated']).toBe('./dist/styles-isolated.css');
      expect(stylesheet, 'The packed stylesheet must be non-empty.').not.toHaveLength(0);
      expect(stylesheet).toContain('--nim-color-primary-500');
      expect(stylesheet).not.toMatch(/--color-(?:primary|neutral|success|warning|error|info)-/);
      expect(stylesheet).not.toMatch(/--font-/);
      expect(stylesheet).not.toMatch(/(?:^|[},])\s*(?:html|body|\*)[\s,{]/m);
      expect(stylesheet).not.toContain(':root');
      expect(stylesheet).toContain('[data-nim-ui] .bg-neutral-950');
      expect(stylesheet).toContain('[data-nim-ui] .rounded-md');
      expect(stylesheet).toContain('[data-nim-ui] .text-sm');
      expect(stylesheet).toContain('[data-nim-ui] .h-px');
      expect(stylesheet).toContain('.dark [data-nim-ui] .dark\\:bg-neutral-100');
      expect(stylesheet).toContain('[data-theme="dark"] [data-nim-ui] .dark\\:bg-neutral-100');
    } finally {
      if (existsSync(output)) rmSync(output, { recursive: true, force: true });
    }
  });

  it('covers Button loading and CardLink styles without renaming the spinner keyframes', () => {
    const stylesheet = readFileSync(join(packageRoot, 'src/styles-isolated.css'), 'utf8');

    expect(stylesheet).toContain('[data-nim-ui] .animate-spin');
    expect(stylesheet).toContain('@keyframes spin');
    expect(stylesheet).toContain('[data-nim-ui] .sr-only');
    expect(stylesheet).toContain('[data-nim-ui] .h-3');
    expect(stylesheet).toContain('[data-nim-ui] .w-6');
    expect(stylesheet).toContain('[data-nim-ui] .-ml-1');
    expect(stylesheet).toContain('[data-nim-ui] .mr-2');
    expect(stylesheet).toContain('[data-nim-ui] .opacity-25');
    expect(stylesheet).toContain('[data-nim-ui] .opacity-75');
    expect(stylesheet).toContain('[data-nim-ui] .focus-visible\\:outline-none:focus-visible');
    expect(stylesheet).toContain('[data-nim-ui] .after\\:absolute::after');
    expect(stylesheet).toContain('[data-nim-ui] .after\\:content-\\[\\\'\\\'\\]::after');
    expect(stylesheet).toContain('[data-nim-ui] .has-\\[\\[data-card-link\\]\\:focus-visible\\]\\:outline-2:has([data-card-link]:focus-visible)');
  });
});
