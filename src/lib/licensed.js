// Titles you hold a written licence for. Add an entry only after the licence is signed.
// Key format:  "movie:<tmdbId>"  or  "tv:<tmdbId>:<season>:<episode>"
// Value: the stream URL supplied by your licensed video provider.
//
// This list is empty on purpose. Until you add entries, every title shows "Where to watch".
export const LICENSED = {
  // "movie:123": "https://your-licensed-provider.example/embed/123",
}

export const isLicensed = key => Object.prototype.hasOwnProperty.call(LICENSED, key)
export const streamFor = key => LICENSED[key]
