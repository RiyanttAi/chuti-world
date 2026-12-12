'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { registerSchema, firstError } from '@/lib/validation';
import { z } from 'zod';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const [v, setV] = useState({ full_name: '', phone: '', email: '', password: '' });
  const [err, setErr] = useState<string | null>(null); const [info, setInfo] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setInfo(null);
    const sb = createClient(); const origin = window.location.origin;
    setBusy(true);
    try {
      if (mode === 'login') {
        const p = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(1, 'Enter your password') }).safeParse(v);
        if (!p.success) return setErr(firstError(p.error));
        const { error } = await sb.auth.signInWithPassword({ email: v.email.trim(), password: v.password });
        if (error) return setErr('Incorrect email or password.');
        window.location.assign(next);
      } else if (mode === 'register') {
        const p = registerSchema.safeParse(v);
        if (!p.success) return setErr(firstError(p.error));
        const { data, error } = await sb.auth.signUp({
          email: p.data.email, password: p.data.password,
          options: { data: { full_name: p.data.full_name, phone: p.data.phone }, emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
        });
        if (error) return setErr(error.message.includes('registered') ? 'An account with this email already exists. Try logging in.' : 'Could not create the account. Please try again.');
        if (data.session) window.location.assign(next); else setInfo('Account created. Check your email and click the link to confirm, then log in.');
      } else if (mode === 'forgot') {
        const p = z.string().email('Enter a valid email').safeParse(v.email.trim());
        if (!p.success) return setErr(firstError(p.error));
        await sb.auth.resetPasswordForEmail(p.data, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
        setInfo('If an account exists for that email, a reset link is on its way.');
      } else {
        if (v.password.length < 8) return setErr('Use at least 8 characters.');
        const { error } = await sb.auth.updateUser({ password: v.password });
        if (error) return setErr('Could not update the password. Open the reset link from your email again.');
        setInfo('Password updated. You can now continue shopping.'); setTimeout(() => window.location.assign('/account'), 1200);
      }
    } finally { setBusy(false); }
  }

  const label = { login: 'Log in', register: 'Create account', forgot: 'Send reset link', reset: 'Save new password' }[mode];
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {mode === 'register' && <>
        <div><label className="label" htmlFor="fn">Full name</label><input id="fn" className="input" autoComplete="name" value={v.full_name} onChange={set('full_name')} /></div>
        <div><label className="label" htmlFor="ph">Mobile number</label><input id="ph" className="input" inputMode="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} /></div></>}
      {mode !== 'reset' && <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" className="input" autoComplete="email" value={v.email} onChange={set('email')} /></div>}
      {mode !== 'forgot' && <div><label className="label" htmlFor="pw">{mode === 'reset' ? 'New password' : 'Password'}</label>
        <input id="pw" type="password" className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={v.password} onChange={set('password')} /></div>}
      {err && <p role="alert" className="alert-error">{err}</p>}
      {info && <p role="status" className="alert-ok">{info}</p>}
      <button className="btn-coral w-full" disabled={busy}>{busy ? 'Please wait…' : label}</button>
    </form>
  );
}
