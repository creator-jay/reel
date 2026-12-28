import React from 'react'
import MediaCard from './MediaCard.jsx'
import styles from './MediaGrid.module.css'

export default function MediaGrid({ items, type, loading, error, onSelect, selectedId }) {
  if (loading) {
    return (
      <div className={styles.grid} aria-busy="true" aria-label="Loading">
        {Array.from({ length: 12 }).map((_, i) => <div key={i} className={styles.skeleton} />)}
      </div>
    )
  }
  if (error) return <p className={styles.message} role="alert">{error}</p>
  if (!items.length) return <p className={styles.message}>No results found. Try a different search.</p>

  return (
    <div className={styles.grid}>
      {items.map(item => (
        <MediaCard
          key={item.id}
          item={item}
          type={type}
          onSelect={onSelect}
          selected={item.id === selectedId}
        />
      ))}
    </div>
  )
}
