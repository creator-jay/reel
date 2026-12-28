# Reel

Discover movies and series, and find where to watch them. Built with React and Vite.

## Setup

1. Install Node.js 20.19 or newer.
2. Copy `.env.example` to `.env` and add your TMDB read key (free at https://www.themoviedb.org/settings/api).
3. Run:

```bash
npm install
npm run dev
```

Open the local address Vite prints. Run `npm run build` to create a production build in `dist/`.

## Important: licensing

Reel only plays titles listed in `src/lib/licensed.js`. Add a title there only after you hold a written licence for it, and only with a stream URL from a licensed provider. Every other title shows "Where to watch", with availability from TMDB and JustWatch.

Do not add streams from unlicensed sources.

## Before launch

- `VITE_` variables are visible in the browser bundle. Move TMDB calls behind a small server so the key stays private.
- Add accounts, saved lists and legal pages (terms, privacy, cookies) if you need them.
- Check the TMDB and JustWatch attribution rules for your use.

## Project structure

```
src/
├── lib/
│   ├── api.js          TMDB requests and helpers
│   └── licensed.js     Titles you hold a licence for
├── components/
│   ├── App.jsx         (see src/App.jsx)
│   ├── MediaCard.jsx / .module.css
│   ├── MediaGrid.jsx / .module.css
│   ├── Player.jsx / .module.css         Plays licensed titles only
│   ├── WhereToWatch.jsx / .module.css   Streaming options
│   └── SeasonPicker.jsx / .module.css
├── pages/
│   ├── Movies.jsx / Page.module.css
│   └── TV.jsx
├── App.jsx / App.module.css
├── index.css           Reel theme tokens and reset
└── main.jsx
```
