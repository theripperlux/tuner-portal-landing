/**
 * Idempotent CLI importer for the 32 initial TunerPortal Showcase candidate records.
 * Usage: npx tsx scripts/import-showcase-references.ts
 */
import fs from 'fs';
import path from 'path';
import { mergeSeedCandidates } from '../src/lib/showcase/seed';
import type { ShowcaseReferenceRecord } from '../src/lib/showcase/types';

const targetPath =
  process.env.SHOWCASE_DATA_FILE ||
  path.join(process.cwd(), 'data', 'showcase', 'references.json');

let existing: ShowcaseReferenceRecord[] = [];
if (fs.existsSync(targetPath)) {
  const parsed = JSON.parse(fs.readFileSync(targetPath, 'utf-8'));
  if (Array.isArray(parsed)) existing = parsed;
}

const { records, addedCount, skippedCount } = mergeSeedCandidates(existing);
fs.mkdirSync(path.dirname(targetPath), { recursive: true });
fs.writeFileSync(targetPath, JSON.stringify(records, null, 2) + '\n', 'utf-8');

console.log(
  `[Showcase Import] Complete: added=${addedCount}, skipped(existing)=${skippedCount}, total=${records.length} -> ${targetPath}`
);
