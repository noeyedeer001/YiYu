import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { LocalDatabase } from '../db/database';

const previous = '新手指南/欢迎使用窗畔.md';
const current = '新手指南/欢迎使用一隅.md';

// Fingerprints of the shipped guides, ignoring only dates and line-ending differences.
// A personal edit or a conflicting target always wins.
function matches(raw: string, expected: string) {
  const text = raw.replaceAll('\r\n', '\n').replace(/^(created_at|updated_at): .*$/gm, '$1:');
  return createHash('sha256').update(text).digest('hex') === expected;
}

export function upgradeGuides(root: string, db: LocalDatabase) {
  const old = path.join(root, 'notes', previous);
  const next = path.join(root, 'notes', current);
  const related = path.join(root, 'notes/新手指南/康奈尔笔记法实践.md');
  if (!fs.existsSync(old) || fs.existsSync(next)) return;
  const raw = fs.readFileSync(old, 'utf8');
  if (!matches(raw, '9499b2b9114d66843897b93f5922a31e0b41d36ea8bf0862e24202b95f9a8fa1')) return;
  const other = fs.existsSync(related) ? fs.readFileSync(related, 'utf8') : '';
  const link = matches(other, '86bccf5cb260be9b0d5ded1462f288fafe3428d749b872c45e8c2fc2ffda17be');
  const backup = fs.mkdtempSync(path.join(root, '.workbench/guide-1.4-'));
  if (link) fs.copyFileSync(related, path.join(backup, path.basename(related)));
  const saved = path.join(backup, path.basename(old));
  fs.writeFileSync(next, raw.replaceAll('窗畔', '一隅'), {flag:'wx'});
  try {
    fs.renameSync(old, saved);
    if (link) fs.writeFileSync(related, other.replace('[[欢迎使用窗畔]]', '[[欢迎使用一隅]]'));
    db.transaction(() => {
      db.run('UPDATE todos SET linked_note_path=? WHERE linked_note_path=?', [current, previous]);
    });
  } catch (err) {
    if (fs.existsSync(saved)) fs.renameSync(saved, old);
    if (link) fs.writeFileSync(related, other);
    fs.unlinkSync(next);
    throw err;
  }
}
