import { useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

type Props = {
  user: User | null;
  status: 'synced' | 'syncing' | 'offline';
  onSync: () => void;
};

export function Account({ user, status, onSync }: Props) {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function sendCode(address: string) {
    if (!supabase || pending) return;
    setPending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signInWithOtp({ email: address });
      if (error) setMessage(error.status === 429 ? 'Wait a moment before requesting another code.' : 'Couldn’t send a code. Check your email address and try again.');
      else {
        setSentTo(address);
        setCode('');
        setMessage('Check your inbox for the sign-in code.');
      }
    } catch { setMessage('Couldn’t reach the sign-in service. Try again when you’re online.'); }
    finally { setPending(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || pending) return;
    if (!sentTo) {
      await sendCode(email.trim());
      return;
    }
    setPending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: code.trim(), type: 'email' });
      if (error) setMessage('That code didn’t work. Check the code or request a new one.');
    } catch { setMessage('Couldn’t reach the sign-in service. Try again when you’re online.'); }
    finally { setPending(false); }
  }

  async function signOut() {
    if (!supabase || pending) return;
    setPending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) setMessage('Couldn’t sign out. Check your connection and try again.');
    } catch { setMessage('Couldn’t sign out. Check your connection and try again.'); }
    finally { setPending(false); }
  }

  return <section className="exercise-card account-card">
    {user ? <>
      <h2>Signed in</h2>
      <p className="account-email">{user.email}</p>
      <p role="status">{status === 'syncing' ? 'Syncing your progress…' : status === 'synced' ? 'Your progress is synced.' : 'Sync is unavailable. New changes are queued on this device.'}</p>
      <div className="account-actions">
        <button className="secondary" disabled={status === 'syncing'} onClick={onSync}>Sync now</button>
        <button className="secondary" disabled={pending} onClick={signOut}>{pending ? 'Signing out…' : 'Sign out'}</button>
      </div>
    </> : !supabase ? <>
      <h2>Guest mode</h2><p>Accounts are unavailable on this deployment. You can keep practicing with progress saved on this device.</p>
    </> : <>
      <h2>Sign in with email</h2>
      <p>Use a one-time email code to keep your Lexify progress across devices.</p>
      <form className="account-form" onSubmit={submit}>
        {sentTo ? <>
          <label htmlFor="account-code">Code sent to {sentTo}</label>
          <input id="account-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}"
            maxLength={10} value={code} onChange={event => setCode(event.target.value)} required />
        </> : <>
          <label htmlFor="account-email">Email address</label>
          <input id="account-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
        </>}
        <div className="account-actions">
          <button className="primary" disabled={pending}>{pending ? 'Please wait…' : sentTo ? 'Verify code' : 'Send code'}</button>
          {sentTo && <>
            <button type="button" className="secondary" disabled={pending} onClick={() => sendCode(sentTo)}>Send again</button>
            <button type="button" className="text-button" disabled={pending} onClick={() => { setSentTo(''); setCode(''); setMessage(''); }}>Change email</button>
          </>}
        </div>
      </form>
    </>}
    {message && <p className="account-message" role="status">{message}</p>}
  </section>;
}
