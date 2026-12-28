import React from 'react'
import { poster, year, rating } from '../lib/api.js'
import styles from './MediaCard.module.css'

export default function MediaCard({ item, type, onSelect, selected }) {
  const title = type === 'movie' ? item.title : item.name
  const date = type === 'movie' ? item.release_date : item.first_air_date
  const src = poster(item.poster_path)
  const score = rating(item.vote_average)

  return (
    <button
      type="button"
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      onClick={() => onSelect(item)}
      aria-pressed={selected}
    >
      <div className={styles.poster}>
        {src ? <img src={src} alt="" loading="lazy" /> : <span className={styles.fallback}>{title}</span>}
      </div>
      <div className={styles.info}>
        <div className={styles.title}>{title}</div>
        <div className={styles.meta}>
          {year(date)}{score ? ` · ★ ${score}` : ''}
        </div>
      </div>
    </button>
  )
}
