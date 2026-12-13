import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const REPORT_PATH = path.join(REPORTS_DIR, 'dependency-audit.md');

/**
 * Parse JSON or NDJSON output from `pnpm audit --json`.
 * @param {string} raw
 */
function parseAuditOutput(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    // Fallback if pnpm outputs NDJSON lines
    const lines = trimmed
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedLines = [];
    for (const line of lines) {
      try {
        parsedLines.push(JSON.parse(line));
      } catch {
        // Skip non-JSON diagnostic lines
      }
    }
    return parsedLines.length > 0 ? parsedLines[parsedLines.length - 1] : null;
  }
}

async function runDependencyAudit() {
  const result = spawnSync('pnpm', ['audit', '--json'], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    timeout: 60_000,
  });

  await fs.mkdir(REPORTS_DIR, { recursive: true });

  const rawStdout = result.stdout ?? '';
  const rawStderr = result.stderr ?? '';
  const parsed = parseAuditOutput(rawStdout);

  const lines = ['# Dependency Security Audit Report', ''];

  if (result.error) {
    lines.push('- **Status:** ERROR');
    lines.push(`- **Execution Error:** ${result.error.message}`);
    lines.push('');
    await fs.writeFile(REPORT_PATH, lines.join('\n'), 'utf8');
    console.error(`Dependency audit failed to execute: ${result.error.message}`);
    process.exit(1);
  }

  if (!parsed || parsed.error) {
    const errorMsg =
      parsed?.error?.summary ||
      parsed?.error?.detail ||
      rawStderr.trim() ||
      `pnpm audit exited with status ${String(result.status)}`;
    lines.push('- **Status:** UNAVAILABLE');
    lines.push(`- **Exit Code:** ${String(result.status)}`);
    lines.push(`- **Details:** ${errorMsg}`);
    lines.push('');
    await fs.writeFile(REPORT_PATH, lines.join('\n'), 'utf8');
    console.warn(`Dependency audit unavailable: ${errorMsg}`);
    console.log(`Report written to ${path.relative(ROOT_DIR, REPORT_PATH)}`);
    process.exit(1);
  }

  const vulnerabilities = parsed.metadata?.vulnerabilities ?? {
    info: 0,
    low: 0,
    moderate: 0,
    high: 0,
    critical: 0,
  };
  const advisories = Object.values(parsed.advisories ?? {});

  const criticalCount = Number(vulnerabilities.critical ?? 0);
  const highCount = Number(vulnerabilities.high ?? 0);
  const moderateCount = Number(vulnerabilities.moderate ?? 0);
  const lowCount = Number(vulnerabilities.low ?? 0);
  const infoCount = Number(vulnerabilities.info ?? 0);
  const totalCount = criticalCount + highCount + moderateCount + lowCount + infoCount;

  const status = criticalCount > 0 ? 'FAIL (Critical advisories detected)' : 'PASS';

  lines.push(`- **Status:** ${status}`);
  lines.push(`- **Total Advisories:** ${advisories.length} (affected paths: ${totalCount})`);
  lines.push(
    `- **Severity Breakdown:** Critical: ${criticalCount}, High: ${highCount}, Moderate: ${moderateCount}, Low: ${lowCount}, Info: ${infoCount}`
  );
  lines.push('');
  lines.push('## Advisories');
  lines.push('');

  if (advisories.length === 0) {
    lines.push('- None reported.');
  } else {
    for (const adv of advisories) {
      const severity = String(adv.severity ?? 'unknown').toUpperCase();
      const moduleName = String(adv.module_name ?? 'unknown');
      const title = String(adv.title ?? 'Untitled advisory');
      const patched = String(adv.patched_versions ?? 'none');
      const url = String(adv.url ?? '');
      lines.push(
        `- **[${severity}] \`${moduleName}\`** — ${title} (patched: \`${patched}\`${url ? `, ref: ${url}` : ''})`
      );
    }
  }
  lines.push('');

  await fs.writeFile(REPORT_PATH, lines.join('\n'), 'utf8');

  console.log(
    `Dependency audit ${status}: critical=${criticalCount}, high=${highCount}, moderate=${moderateCount}, low=${lowCount}, info=${infoCount}`
  );
  console.log(`Report written to ${path.relative(ROOT_DIR, REPORT_PATH)}`);

  if (criticalCount > 0) {
    process.exit(1);
  }
}

await runDependencyAudit();
