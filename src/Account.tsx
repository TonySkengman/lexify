import { useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Language } from './content';
import { displayName, displayNameLimit } from './greetings';
import { supabase } from './supabase';
import { translations } from './translations';

type Props = {
  user: User | null;
  language: Language;
  status: 'synced' | 'syncing' | 'offline';
  onSync: () => void;
};

export function Account({ user, language, status, onSync }: Props) {
  const copy = translations[language].account;
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<keyof typeof copy.messages | ''>('');
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const savedName = displayName(user?.user_metadata.display_name);
  const nameInput = nameDraft ?? savedName;
  const formattedCode = code.length > 4 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = displayName(nameInput);
    if (!user || !supabase || pending || savingName || name === savedName) return;
    setSavingName(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ data: { display_name: name || null } });
      if (error) setMessage('nameSaveFailed');
      else {
        setNameDraft(null);
        setMessage('nameSaved');
      }
    } catch { setMessage('nameSaveFailed'); }
    finally { setSavingName(false); }
  }

  async function sendCode(address: string) {
    if (!supabase || pending) return;
    setPending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signInWithOtp({ email: address });
      if (error) setMessage(error.status === 429 ? 'rateLimited' : 'sendFailed');
      else {
        setSentTo(address);
        setCode('');
        setMessage('codeSent');
      }
    } catch { setMessage('connectionFailed'); }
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
      const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: code, type: 'email' });
      if (error) setMessage('invalidCode');
    } catch { setMessage('connectionFailed'); }
    finally { setPending(false); }
  }

  async function signOut() {
    if (!supabase || pending || savingName) return;
    setPending(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) setMessage('signOutFailed');
    } catch { setMessage('signOutFailed'); }
    finally { setPending(false); }
  }

  return <section className="exercise-card account-card">
    {user ? <>
      <h2>{copy.signedIn}</h2>
      <p className="account-email">{user.email}</p>
      <p role="status">{copy.status[status]}</p>
      <form className="account-form" onSubmit={saveName}>
        <label htmlFor="account-display-name">{copy.displayName}</label>
        <input id="account-display-name" type="text" autoComplete="nickname" maxLength={displayNameLimit}
          value={nameInput} aria-describedby="display-name-description" disabled={pending || savingName}
          onChange={event => { setNameDraft(event.target.value); setMessage(''); }} />
        <p id="display-name-description">{copy.displayNameDescription}</p>
        <div className="account-actions">
          <button type="submit" className="secondary" disabled={pending || savingName || displayName(nameInput) === savedName}>
            {savingName ? copy.wait : copy.saveName}
          </button>
        </div>
      </form>
      <div className="account-actions">
        <button className="secondary" disabled={status === 'syncing'} onClick={onSync}>{copy.syncNow}</button>
        <button className="secondary" disabled={pending || savingName} onClick={signOut}>{pending ? copy.signingOut : copy.signOut}</button>
      </div>
    </> : !supabase ? <>
      <h2>{copy.guestMode}</h2><p>{copy.guestDescription}</p>
    </> : <>
      <h2>{copy.signInWithEmail}</h2>
      <p>{copy.signInDescription}</p>
      <form className="account-form" onSubmit={submit}>
        {sentTo ? <>
          <label htmlFor="account-code">{copy.codeSentTo(sentTo)}</label>
          <input id="account-code" autoComplete="one-time-code" inputMode="numeric" placeholder="XXXX-XXXX" pattern="[0-9]{4}-[0-9]{4}"
            value={formattedCode} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} required />
        </> : <>
          <label htmlFor="account-email">{copy.email}</label>
          <input id="account-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
        </>}
        <div className="account-actions">
          <button className="primary" disabled={pending}>{pending ? copy.wait : sentTo ? copy.verifyCode : copy.sendCode}</button>
          {sentTo && <>
            <button type="button" className="secondary" disabled={pending} onClick={() => sendCode(sentTo)}>{copy.resendCode}</button>
            <button type="button" className="text-button" disabled={pending} onClick={() => { setSentTo(''); setCode(''); setMessage(''); }}>{copy.changeEmail}</button>
          </>}
        </div>
      </form>
    </>}
    {message && <p className="account-message" role="status">{copy.messages[message]}</p>}
  </section>;
}
