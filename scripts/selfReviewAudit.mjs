/**
 * Self-Review Gate Otomatis Pra-Rilis untuk LANGKAH PULANG:
 * Wajib dijalankan sebelum vite build & git push agar TIDAK ADA bug layar hitam / crash runtime:
 *  1. Audit Rules of Hooks React (nol pemanggilan useXxx setelah early `return` di seluruh komponen .tsx)
 *  2. Audit Konsistensi Selector Zustand (`useGameStore((s) => s.xyz)` wajib terdefinisi di implementasi store)
 *  3. Audit Barrel Ikon `lucide-react` (setiap ikon yang diimpor wajib ada di paket lucide-react)
 */
import fs from 'node:fs';
import path from 'node:path';

function walkFiles(dir, ext) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, ext));
    } else if (entry.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

const errors = [];
const tsxFiles = walkFiles('src', '.tsx');
const allSrcFiles = [...tsxFiles, ...walkFiles('src', '.ts')];

// 1. Audit Rules of Hooks React (deteksi hook setelah early return di level komponen)
for (const file of tsxFiles) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let currentComp = '';
  let earlyReturnLine = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const compMatch = line.match(/^(?:export\s+)?(?:const|function)\s+([A-Z][A-Za-z0-9_]*)/);
    if (compMatch) {
      currentComp = compMatch[1];
      earlyReturnLine = 0;
    }
    if (!currentComp) continue;

    if (/^ {2}if\s*\([^)]*\)\s*return\s+null;/.test(line) || /^ {2,4}return\s+null;/.test(line)) {
      earlyReturnLine = i + 1;
    } else if (
      earlyReturnLine > 0 &&
      /^ {2}(?:const|let|var|return)?[^\n]*\buse[A-Z][A-Za-z0-9_]*\s*\(/.test(line)
    ) {
      errors.push(
        `[HOOK_ORDER] ${file}:${i + 1} (${currentComp}) memanggil hook setelah early return di baris ${earlyReturnLine}: ${line.trim()}`,
      );
    }
  }
}

// 2. Audit Selector & Action di useGameStore.ts
const storeCode = fs.readFileSync('src/store/useGameStore.ts', 'utf8');
const implBodyStart = storeCode.indexOf('export const useGameStore');
const implBody = implBodyStart >= 0 ? storeCode.slice(implBodyStart) : storeCode;
const definedStoreKeys = new Set();
for (const m of implBody.matchAll(/^\s{4}([A-Za-z0-9_]+)\s*:/gm)) {
  definedStoreKeys.add(m[1]);
}

for (const file of allSrcFiles) {
  const code = fs.readFileSync(file, 'utf8');
  for (const m of code.matchAll(/useGameStore\(\s*\(\s*([A-Za-z0-9_]+)\s*\)\s*=>\s*\1\.([A-Za-z0-9_]+)/g)) {
    const key = m[2];
    if (!definedStoreKeys.has(key)) {
      errors.push(`[MISSING_STORE_KEY] ${file} memilih state/action "s.${key}" tetapi tidak ditemukan di implementasi useGameStore.ts!`);
    }
  }
}

// 3. Audit Ikon lucide-react & sinkronisasi deklarasi ringan src/types/lucide-used.d.ts (hemat ~220 MB RAM tsc & VS Code)
const lucideBarrelPath = path.resolve('node_modules/lucide-react/dist/esm/lucide-react.js');
if (fs.existsSync(lucideBarrelPath)) {
  const barrel = fs.readFileSync(lucideBarrelPath, 'utf8');
  const validIcons = new Set();
  for (const m of barrel.matchAll(/default\s+as\s+([A-Za-z0-9_]+)/g)) {
    validIcons.add(m[1]);
  }
  const usedIcons = new Set();
  for (const file of allSrcFiles) {
    const code = fs.readFileSync(file, 'utf8');
    for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]/g)) {
      const parts = m[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      for (const part of parts) {
        if (part.startsWith('type ')) continue;
        const sym = part.split(/\s+as\s+/)[0].trim();
        if (sym && !validIcons.has(sym)) {
          errors.push(`[INVALID_LUCIDE_ICON] ${file} mengimpor "${sym}" yang tidak ada di lucide-react!`);
        } else if (sym) {
          usedIcons.add(sym);
        }
      }
    }
  }

  if (errors.length === 0 && usedIcons.size > 0) {
    const sorted = Array.from(usedIcons).sort();
    const dtsLines = [
      "import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';",
      '',
      'export interface LucideProps extends Partial<SVGProps<SVGSVGElement>>, RefAttributes<SVGSVGElement> {',
      '  size?: string | number;',
      '  color?: string;',
      '  strokeWidth?: string | number;',
      '  absoluteStrokeWidth?: boolean;',
      '}',
      "export type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>;",
      '',
      ...sorted.map((sym) => `export declare const ${sym}: LucideIcon;`),
      '',
    ];
    const nextDts = dtsLines.join('\n');
    const dtsPath = path.resolve('src/types/lucide-used.d.ts');
    const prevDts = fs.existsSync(dtsPath) ? fs.readFileSync(dtsPath, 'utf8') : '';
    if (prevDts !== nextDts) {
      fs.writeFileSync(dtsPath, nextDts, 'utf8');
    }
  }
}

if (errors.length > 0) {
  console.error('\n❌ SELF-REVIEW AUDIT GAGAL:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log(
  `✓ Self-Review Audit Lulus Bersih (${tsxFiles.length} komponen TSX, ${definedStoreKeys.size} state/action store terverifikasi).`,
);
