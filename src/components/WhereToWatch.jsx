import React, { useEffect, useState } from 'react'
import { api, providersFor, logo } from '../lib/api.js'
import styles from './WhereToWatch.module.css'

export default function WhereToWatch({ type, id, title }) {
  const [state, setState] = useState({ loading: true })

  useEffect(() => {
    let live = true
    setState({ loading: true })
    api.providers(type, id)
      .then(d => live && setState({ loading: false, data: providersFor(d) }))
      .catch(e => live && setState({ loading: false, error: e.message }))
    return () => { live = false }
  }, [type, id])

  return (
    <section className={styles.box} aria-live="polite">
      <h3 className={styles.heading}>Where to watch{title ? ` · ${title}` : ''}</h3>
      <p className={styles.note}>Reel doesn’t play this title yet. Choose a service below.</p>

      {state.loading && <p className={styles.muted}>Checking availability…</p>}
      {state.error && <p className={styles.muted}>Couldn’t load availability. Try again in a moment.</p>}

      {!state.loading && !state.error && (!state.data || !(state.data.flatrate.length || state.data.rent.length || state.data.buy.length)) && (
        <p className={styles.muted}>No streaming options are listed for your region.</p>
      )}

      {state.data && (
        <>
          <Group label="Included with subscription" items={state.data.flatrate} />
          <Group label="Rent" items={state.data.rent} />
          <Group label="Buy" items={state.data.buy} />
          {state.data.link && (
            <a className={styles.link} href={state.data.link} target="_blank" rel="noopener noreferrer">
              Full list on JustWatch
            </a>
          )}
        </>
      )}

      <p className={styles.attr}>Availability data from TMDB and JustWatch.</p>
    </section>
  )
}

function Group({ label, items }) {
  if (!items.length) return null
  return (
    <div className={styles.group}>
      <h4 className={styles.groupLabel}>{label}</h4>
      <ul className={styles.list}>
        {items.map(p => (
          <li key={p.provider_id} className={styles.item}>
            {p.logo_path && <img src={logo(p.logo_path)} alt="" width="32" height="32" />}
            <span>{p.provider_name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
