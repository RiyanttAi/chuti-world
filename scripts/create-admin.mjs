// Secure first-admin setup. Run locally:  npm run create-admin
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local. No credentials are hardcoded:
// email and password are typed at the prompt (or passed via ADMIN_EMAIL / ADMIN_PASSWORD env vars).
import { createClient } from '@supabase/supabase-js';
import readline from 'node:readline';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) { console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local'); process.exit(1); }

function ask(q, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) { rl._writeToOutput = (s) => { if (s.includes(q)) rl.output.write(s); else rl.output.write('*'); }; }
    rl.question(q, (a) => { rl.close(); if (hidden) console.log(); resolve(a.trim()); });
  });
}

const email = process.env.ADMIN_EMAIL || (await ask('Admin email: '));
const password = process.env.ADMIN_PASSWORD || (await ask('Admin password (min 12 chars): ', true));
if (!/^\S+@\S+\.\S+$/.test(email)) { console.error('Invalid email'); process.exit(1); }
if (password.length < 12) { console.error('Password must be at least 12 characters'); process.exit(1); }

const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let userId;
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  if (!/already|registered|exists/i.test(error.message)) { console.error('Could not create user:', error.message); process.exit(1); }
  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  userId = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
  if (!userId) { console.error('User exists but could not be found.'); process.exit(1); }
  console.log('User already exists; granting admin role to the existing account.');
} else { userId = created.user.id; }

const { error: roleErr } = await admin.from('user_roles').upsert({ user_id: userId, role: 'admin' });
if (roleErr) { console.error('Could not assign role:', roleErr.message); process.exit(1); }
console.log(`Done. ${email} is now an admin. Sign in at /admin/login`);
