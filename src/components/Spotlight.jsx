import React from 'react'
import { poster, year } from '../lib/api.js'
import styles from './Spotlight.module.css'

export default function Spotlight({ item, onSelect }) {
  if (!item?.backdrop_path) return null
  return (
    <section className={styles.hero} style={{ backgroundImage: `url(${poster(item.backdrop_path, 'w1280')})` }}>
      <div className={styles.island}>
        <h2>{item.title || item.name}</h2>
        <p>{year(item.release_date || item.first_air_date)}</p>
        <button type="button" onClick={() => onSelect(item)}>View details</button>
      </div>
    </section>
  )
}
