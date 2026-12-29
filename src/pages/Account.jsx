import React, { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { write } from '../lib/store.js'
import s from '../App.module.css'

export default function Account({ user }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  if (!supabase) return <p>Accounts are not switched on yet. My List is saved on this device.</p>

  async function run(action) {
    setBusy(true)
    setMsg('')
    const { data, error } = await action()
    if (error) setMsg(error.message)
    else if (data?.user && !data.session) setMsg('Check your email to confirm your account, then sign in.')
    setBusy(false)
  }
  async function signOut() {
    await supabase.auth.signOut()
    write('reel:list', [])
    location.hash = '/'
  }

  if (user) return (
    <>
      <h1 className={s.heading}>Account</h1>
      <p>Signed in as {user.email}</p>
      <div className={s.actions}><button className={s.action} onClick={signOut}>Sign out</button></div>
    </>
  )
  return (
    <form onSubmit={e => { e.preventDefault(); run(() => supabase.auth.signInWithPassword({ email, password })) }}>
      <h1 className={s.heading}>Sign in</h1>
      <div className={s.actions}>
        <input className={s.field} type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" aria-label="Email" autoComplete="email" />
        <input className={s.field} type="password" required minLength="8" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (8+ characters)" aria-label="Password" autoComplete="current-password" />
      </div>
      <div className={s.actions}>
        <button className={s.action} disabled={busy}>Sign in</button>
        <button className={s.action} disabled={busy} type="button" onClick={e => e.target.form.reportValidity() && run(() => supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + import.meta.env.BASE_URL } }))}>Create account</button>
      </div>
      <p aria-live="polite">{msg}</p>
    </form>
  )
}
