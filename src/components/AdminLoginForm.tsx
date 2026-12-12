'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function AdminLoginForm() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr(null);
      const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
      if (error) { setErr('Incorrect email or password.'); setBusy(false); return; }
      window.location.assign('/admin'); // the admin layout verifies the admin role on the server
    }}>
      <div><label className="label" htmlFor="ae">Email</label><input id="ae" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div><label className="label" htmlFor="ap">Password</label><input id="ap" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      {err && <p role="alert" className="alert-error">{err}</p>}
      <button className="btn-coral w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
