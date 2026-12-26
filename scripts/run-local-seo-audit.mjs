#!/usr/bin/env node
/**
 * PHASE 10 & 11 — Starts the built Next.js production server on an ephemeral local port,
 * runs the full sitemap HTML SEO audit against actual generated production HTML,
 * verifies localized OG image & German Showcase translations, and cleanly shuts down.
 */
import { spawn } from 'child_process';

const PORT = process.env.SEO_AUDIT_PORT || '3010';
const BASE_URL = `http://127.0.0.1:${PORT}`;
const OUT_FILE = process.argv[2] || 'seo-validation-results.json';

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/sitemap.xml`);
      if (res.ok) return;
    } catch {
      // still booting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for Next.js production server at ${url}`);
}

function runAudit() {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [
        'scripts/seo-audit.mjs',
        '--base-url',
        BASE_URL,
        '--canonical-origin',
        'https://tunerportal.com',
        '--concurrency',
        '12',
        '--out',
        OUT_FILE,
        '--fail-on-error',
      ],
      { stdio: 'inherit' }
    );
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`seo-audit exited with code ${code}`));
    });
  });
}

async function verifyExtraLiveChecks() {
  // 1. Verify /api/og/showcase?locale=de returns valid PNG image
  const ogRes = await fetch(`${BASE_URL}/api/og/showcase?locale=de`);
  const ogType = ogRes.headers.get('content-type') || '';
  if (!ogRes.ok || !ogType.includes('image/png')) {
    throw new Error(`OG image check failed: HTTP ${ogRes.status}, content-type=${ogType}`);
  }

  // 2. Verify /de/powered-by-tunerportal translates geographic labels (Mitteleuropa, zero raw 'Central Europe')
  const deShowcaseRes = await fetch(`${BASE_URL}/de/powered-by-tunerportal`);
  const deHtml = await deShowcaseRes.text();
  if (!deShowcaseRes.ok) {
    throw new Error(`/de/powered-by-tunerportal returned HTTP ${deShowcaseRes.status}`);
  }
  if (!deHtml.includes('Mitteleuropa')) {
    throw new Error('/de/powered-by-tunerportal missing German translation "Mitteleuropa"');
  }
  // Check visible HTML (strip script tags) for raw English "Central Europe"
  const visibleDeHtml = deHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
  if (visibleDeHtml.includes('Central Europe')) {
    throw new Error('/de/powered-by-tunerportal still renders untranslated "Central Europe"');
  }

  console.log(
    JSON.stringify(
      {
        extraLiveChecks: {
          ogShowcaseDeStatus: ogRes.status,
          ogShowcaseDeContentType: ogType,
          deShowcaseHasMitteleuropa: true,
          deShowcaseHasUntranslatedCentralEurope: false,
        },
      },
      null,
      2
    )
  );
}

async function main() {
  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', PORT, '-H', '127.0.0.1'],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        NODE_ENV: 'production',
        // Local smoke-test placeholders (required by src/instrumentation.ts in production mode)
        BACKEND_API_URL: process.env.BACKEND_API_URL || 'https://api.tunerportal.com',
        INTERNAL_PROXY_SECRET:
          process.env.INTERNAL_PROXY_SECRET || 'local_seo_audit_placeholder_secret_32ch',
        DYNO_SIGNING_SECRET:
          process.env.DYNO_SIGNING_SECRET || 'local_seo_audit_dyno_secret_32chars',
      },
    }
  );

  server.stderr?.on('data', (chunk) => {
    const s = chunk.toString();
    if (s.includes('[startup]')) process.stderr.write(s);
  });

  try {
    await waitForServer(BASE_URL);
    await runAudit();
    await verifyExtraLiveChecks();
  } finally {
    if (process.platform === 'win32' && server.pid) {
      spawn('taskkill', ['/pid', String(server.pid), '/f', '/t'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
