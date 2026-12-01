import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = path.resolve(__dirname, '..');

function listCodeFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'test') continue;
      files.push(...listCodeFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractImports(source: string): string[] {
  const imports: string[] = [];
  const regex = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

describe('Screaming Architecture & Reglas de Frontend', () => {
  const allFiles = listCodeFiles(SRC_ROOT);

  it('solo src/services/config/env.ts puede leer import.meta.env', () => {
    const allowedPath = path.normalize(path.join(SRC_ROOT, 'services', 'config', 'env.ts'));
    const offenders: string[] = [];

    for (const file of allFiles) {
      if (path.normalize(file) === allowedPath) continue;
      const content = fs.readFileSync(file, 'utf8');
      const withoutComments = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '');
      if (withoutComments.includes('import.meta.env')) {
        offenders.push(path.relative(SRC_ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it('no utiliza react-router ni react-router-dom (navegación interna en AppShell)', () => {
    const offenders: string[] = [];
    for (const file of allFiles) {
      const imports = extractImports(fs.readFileSync(file, 'utf8'));
      if (imports.some((imp) => imp.startsWith('react-router'))) {
        offenders.push(path.relative(SRC_ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it('src/global nunca importa desde src/modules', () => {
    const globalRoot = path.join(SRC_ROOT, 'global');
    const globalFiles = listCodeFiles(globalRoot);
    const offenders: string[] = [];

    for (const file of globalFiles) {
      const imports = extractImports(fs.readFileSync(file, 'utf8'));
      for (const imp of imports) {
        if (!imp.startsWith('.')) continue;
        const resolved = path.resolve(path.dirname(file), imp);
        if (resolved.startsWith(path.join(SRC_ROOT, 'modules'))) {
          offenders.push(`${path.relative(SRC_ROOT, file)} -> ${imp}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('cada módulo expone index.ts y ninguna importación externa entra en sus carpetas privadas', () => {
    const modulesRoot = path.join(SRC_ROOT, 'modules');
    const moduleNames = fs
      .readdirSync(modulesRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const modName of moduleNames) {
      const indexFile = path.join(modulesRoot, modName, 'index.ts');
      expect(fs.existsSync(indexFile)).toBe(true);
    }

    const deepImportViolations: string[] = [];

    for (const file of allFiles) {
      const imports = extractImports(fs.readFileSync(file, 'utf8'));
      for (const imp of imports) {
        if (!imp.startsWith('.')) continue;
        const resolved = path.resolve(path.dirname(file), imp);

        for (const modName of moduleNames) {
          const modDir = path.join(modulesRoot, modName);
          const isTargetInsideModule =
            resolved === modDir || resolved.startsWith(modDir + path.sep);
          const isSourceInsideSameModule =
            file.startsWith(modDir + path.sep);

          if (isTargetInsideModule && !isSourceInsideSameModule) {
            const allowedTargets = [modDir, path.join(modDir, 'index'), path.join(modDir, 'index.ts')];
            if (!allowedTargets.includes(resolved)) {
              deepImportViolations.push(`${path.relative(SRC_ROOT, file)} -> ${imp}`);
            }
          }
        }
      }
    }

    expect(deepImportViolations).toEqual([]);
  });
});
