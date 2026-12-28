import React from 'react'
import { isLicensed, streamFor } from '../lib/licensed.js'
import WhereToWatch from './WhereToWatch.jsx'
import styles from './Player.module.css'

export default function Player({ type, id, title, licenceKey }) {
  const key = licenceKey || `${type}:${id}`
  if (!isLicensed(key)) return <WhereToWatch type={type} id={id} title={title} />

  return (
    <div className={styles.box}>
      <iframe
        src={streamFor(key)}
        title={title}
        allow="fullscreen; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}
