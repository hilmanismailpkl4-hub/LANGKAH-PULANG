/// <reference lib="es2020" />
import * as fs from 'node:fs';
import * as path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

declare const process: { cwd(): string };

function formatBytesLabel(bytes: number): string {
  if (bytes >= 1048576) {
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getDirBytes(dir: string, skipNames: Set<string>): number {
  let sum = 0;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (skipNames.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        sum += getDirBytes(full, skipNames);
      } else if (entry.isFile() && !entry.name.endsWith('.map')) {
        sum += fs.statSync(full).size;
      }
    }
  } catch {
    // Abaikan jika folder belum ada
  }
  return sum;
}

/**
 * Plugin Vite otomatis (enforce: 'post'): setelah seluruh berkas dist/ selesai ditulis,
 * menghitung ukuran nyata seluruh bundle (JS + CSS + HTML + aset publik)—baik bertambah
 * maupun berkurang—lalu menyuntikkannya langsung ke dist/index.html agar layar loading
 * selalu menampilkan ukuran file terbaru yang 100% akurat di setiap update!
 */
function langkahPulangBuildMetaPlugin(): Plugin {
  const buildId = Date.now().toString(36);

  return {
    name: 'langkah-pulang-build-meta',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (ctx.server) {
        const devEst = 2960 * 1024;
        return html
          .replace(/__LP_TOTAL_BYTES__/g, String(devEst))
          .replace(/__LP_TOTAL_SIZE_LABEL__/g, formatBytesLabel(devEst))
          .replace(/__LP_BUILD_ID__/g, `dev-${buildId}`);
      }
      return html;
    },
    writeBundle(outputOptions) {
      const outDir = outputOptions.dir
        ? path.resolve(outputOptions.dir)
        : path.resolve(process.cwd(), 'dist');
      const indexHtmlPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const totalBytes = getDirBytes(outDir, new Set(['voices', 'sw.js', 'icon-192.png', 'icon-512.png']));
      const label = formatBytesLabel(totalBytes);

      const rawHtml = fs.readFileSync(indexHtmlPath, 'utf8');
      const patchedHtml = rawHtml
        .replace(/__LP_TOTAL_BYTES__/g, String(totalBytes))
        .replace(/__LP_TOTAL_SIZE_LABEL__/g, label)
        .replace(/__LP_BUILD_ID__/g, buildId);

      fs.writeFileSync(indexHtmlPath, patchedHtml, 'utf8');
      this.info(
        `[langkah-pulang] Ukuran file build otomatis disuntikkan ke dist/index.html: ${label} (${totalBytes} bytes) · build ${buildId}`,
      );
    },
  };
}

/**
 * Pengoptimal Barrel Import (setara Next.js optimizePackageImports):
 * Mengubah import dari barrel raksasa (`lucide-react` 1.550+ file, `@react-three/drei` 138 modul,
 * `three-stdlib` 300+ loader/shader, dan `@react-three/postprocessing`) langsung ke berkas spesifiknya
 * sehingga Rollup tidak perlu mem-parsing ratusan modul tak terpakai ke AST RAM!
 */
function lucideBarrelOptimizerPlugin(): Plugin {
  const iconFileBySymbol = new Map<string, string>();
  const directNamedExports: Record<string, Record<string, string>> = {
    '@react-three/drei': {
      Environment: 'node_modules/@react-three/drei/core/Environment.js',
      Lightformer: 'node_modules/@react-three/drei/core/Lightformer.js',
    },
    'three-stdlib': {
      GroundProjectedEnv: 'node_modules/three-stdlib/objects/GroundProjectedEnv.js',
      RGBELoader: 'node_modules/three-stdlib/loaders/RGBELoader.js',
      EXRLoader: 'node_modules/three-stdlib/loaders/EXRLoader.js',
      isWebGL2Available: 'node_modules/three-stdlib/misc/WebGL.js',
    },
    '@react-three/postprocessing': {
      EffectComposer: 'node_modules/@react-three/postprocessing/dist/EffectComposer.js',
      Bloom: 'node_modules/@react-three/postprocessing/dist/effects/Bloom.js',
      HueSaturation: 'node_modules/@react-three/postprocessing/dist/effects/HueSaturation.js',
      Vignette: 'node_modules/@react-three/postprocessing/dist/effects/Vignette.js',
    },
  };

  return {
    name: 'langkah-pulang-lucide-optimizer',
    enforce: 'pre',
    buildStart() {
      iconFileBySymbol.clear();
      try {
        const esmDir = path.resolve(process.cwd(), 'node_modules/lucide-react/dist/esm');
        const barrel = fs.readFileSync(path.join(esmDir, 'lucide-react.js'), 'utf8');
        const exportLineRe = /export\s*\{([^}]+)\}\s*from\s*'(\.\/icons\/[^']+)';/g;
        let match: RegExpExecArray | null;
        while ((match = exportLineRe.exec(barrel)) !== null) {
          const specifiers = match[1];
          const targetFull = path.resolve(esmDir, match[2]).replace(/\\/g, '/');
          const aliasRe = /default\s+as\s+([A-Za-z0-9_]+)/g;
          let aMatch: RegExpExecArray | null;
          while ((aMatch = aliasRe.exec(specifiers)) !== null) {
            iconFileBySymbol.set(aMatch[1], targetFull);
          }
        }
      } catch {
        // Fallback aman ke barrel standar bila struktur paket berubah
      }
    },
    transform(code, id) {
      const norm = id.replace(/\\/g, '/');
      let changed = false;
      let rewritten = code;

      // 1. Direct named submodule rewrite untuk @react-three/drei, three-stdlib (di dalam drei & postprocessing), dan @react-three/postprocessing
      if (
        (norm.includes('/src/') ||
          norm.includes('/node_modules/@react-three/drei/core/') ||
          norm.includes('/node_modules/@react-three/postprocessing/')) &&
        (rewritten.includes('@react-three/drei') ||
          rewritten.includes('three-stdlib') ||
          rewritten.includes('@react-three/postprocessing'))
      ) {
        rewritten = rewritten.replace(
          /import\s*\{([^}]+)\}\s*from\s*['"](@react-three\/drei|three-stdlib|@react-three\/postprocessing)['"]\s*;?/g,
          (full, inner: string, pkgName: string) => {
            const table = directNamedExports[pkgName];
            if (!table) return full;
            const parts = inner
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const lines: string[] = [];
            for (const part of parts) {
              if (part.startsWith('type ')) return full;
              const asMatch = /^([A-Za-z0-9_]+)(?:\s+as\s+([A-Za-z0-9_]+))?$/.exec(part);
              if (!asMatch) return full;
              const imported = asMatch[1];
              const local = asMatch[2] || imported;
              const relTarget = table[imported];
              if (!relTarget) return full;
              const absTarget = path.resolve(process.cwd(), relTarget).replace(/\\/g, '/');
              if (!fs.existsSync(absTarget)) return full;
              lines.push(
                local === imported
                  ? `import { ${imported} } from '${absTarget}';`
                  : `import { ${imported} as ${local} } from '${absTarget}';`,
              );
            }
            if (lines.length === 0) return full;
            changed = true;
            return lines.join('\n');
          },
        );
      }

      // 2. Direct icon file rewrite untuk lucide-react di src/
      if (iconFileBySymbol.size > 0 && norm.includes('/src/') && rewritten.includes('lucide-react')) {
        rewritten = rewritten.replace(
          /import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]\s*;?/g,
          (full, inner: string) => {
            const parts = inner
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const lines: string[] = [];
            for (const part of parts) {
              if (part.startsWith('type ')) return full;
              const asMatch = /^([A-Za-z0-9_]+)(?:\s+as\s+([A-Za-z0-9_]+))?$/.exec(part);
              if (!asMatch) return full;
              const imported = asMatch[1];
              const local = asMatch[2] || imported;
              const targetPath = iconFileBySymbol.get(imported);
              if (!targetPath) return full;
              lines.push(`import ${local} from '${targetPath}';`);
            }
            if (lines.length === 0) return full;
            changed = true;
            return lines.join('\n');
          },
        );
      }

      return changed ? { code: rewritten, map: null } : null;
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [
    lucideBarrelOptimizerPlugin(),
    ...(command === 'serve' ? [react()] : []),
    langkahPulangBuildMetaPlugin(),
  ],
  esbuild: {
    jsx: 'automatic',
  },
  resolve:
    command === 'build'
      ? {
          alias: [
            {
              find: /^three$/,
              replacement: path.resolve(
                process.cwd(),
                'node_modules/three/build/three.module.min.js',
              ),
            },
          ],
        }
      : undefined,
  build: {
    target: 'es2020',
    reportCompressedSize: false,
    chunkSizeWarningLimit: 2800,
    rollupOptions: {
      cache: false,
      maxParallelFileOps: 2,
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (norm.includes('/node_modules/three/')) return 'three';
          if (norm.includes('/node_modules/@react-three/')) return 'r3f';
          if (norm.includes('/node_modules/@supabase/')) return 'supabase';
          if (norm.includes('/src/data/')) return 'story-data';
          if (norm.includes('/src/components/world/')) return 'world-3d';
          if (norm.includes('/src/components/ui/')) return 'game-ui';
          return undefined;
        },
      },
    },
  },
}));
