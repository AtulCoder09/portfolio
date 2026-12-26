import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const rootDir = process.cwd();

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
  }
  return out;
}

function listFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...listFiles(full));
    else results.push(full);
  }
  return results;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
  console.log(`  [PASS] ${message}`);
}

console.log('1) Static Secret & Git Hygiene Checks');
const gitignore = fs.readFileSync(path.join(rootDir, '.gitignore'), 'utf8');
assert(gitignore.includes('.env'), '.gitignore excludes .env files');

const frontendFiles = [
  ...listFiles(path.join(rootDir, 'src')),
  path.join(rootDir, 'index.html'),
];
for (const file of frontendFiles) {
  const text = fs.readFileSync(file, 'utf8');
  assert(
    !/service_role/i.test(text) || file.endsWith('supabase.ts'),
    `No service_role secret in ${path.relative(rootDir, file)}`,
  );
  assert(
    !text.includes('sb_secret_'),
    `No Supabase secret key in ${path.relative(rootDir, file)}`,
  );
}

console.log('\n2) Schema RLS Policy Verification (supabase/schema.sql)');
const schemaSql = fs.readFileSync(path.join(rootDir, 'supabase', 'schema.sql'), 'utf8');
const requiredTables = [
  'admin_users',
  'projects',
  'skill_categories',
  'experiences',
  'education',
  'site_profile',
  'contact_messages',
];
for (const tbl of requiredTables) {
  assert(
    schemaSql.includes(`alter table public.${tbl} enable row level security`),
    `RLS enabled on public.${tbl}`,
  );
}
assert(
  schemaSql.includes("bucket_id in ('project-media', 'resume-files') and public.is_admin()"),
  'Storage write policies restricted to public.is_admin() for project-media and resume-files',
);

const env = { ...loadEnvFile(path.join(rootDir, '.env')), ...process.env };
const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey || url.includes('your-project-id')) {
  console.log(
    '\n3) Live Supabase Anon RLS Test SKIPPED (.env not yet configured with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).',
  );
  console.log('   Once .env is configured, re-run `npm run verify:rls` to test live RLS enforcement.');
  process.exit(0);
}

console.log('\n3) Live Logged-Out (Anon) Supabase RLS Verification');
const anon = createClient(url, anonKey, { auth: { persistSession: false } });

const contentTables = ['projects', 'skill_categories', 'experiences', 'education', 'site_profile'];
for (const tbl of contentTables) {
  const { data: drafts, error: draftErr } = await anon
    .from(tbl)
    .select('id, status')
    .eq('status', 'draft');
  assert(!draftErr && (drafts?.length ?? 0) === 0, `Anon cannot read draft rows from ${tbl}`);

  const { error: delErr, data: delData } = await anon
    .from(tbl)
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000')
    .select('id');
  assert(
    Boolean(delErr) || (delData?.length ?? 0) === 0,
    `Anon cannot delete rows from ${tbl}`,
  );
}

const { error: projInsertErr } = await anon.from('projects').insert({
  title: 'Unauthorized Test',
  description: 'Should be blocked by RLS policy.',
  category: 'Test',
  status: 'published',
});
assert(Boolean(projInsertErr), 'Anon cannot insert into projects');

const { data: msgRead, error: msgReadErr } = await anon.from('contact_messages').select('*');
assert(
  Boolean(msgReadErr) || (msgRead?.length ?? 0) === 0,
  'Anon cannot read contact_messages',
);

const { error: uploadErr } = await anon.storage
  .from('project-media')
  .upload('rls-test/unauth.png', new Blob(['x'], { type: 'image/png' }));
assert(Boolean(uploadErr), 'Anon cannot upload to project-media bucket');

const { error: pdfUploadErr } = await anon.storage
  .from('resume-files')
  .upload('rls-test/unauth.pdf', new Blob(['%PDF'], { type: 'application/pdf' }));
assert(Boolean(pdfUploadErr), 'Anon cannot upload to resume-files bucket');

console.log('\nAll static and live logged-out RLS checks passed.');
