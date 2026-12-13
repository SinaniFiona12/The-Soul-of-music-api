# The Soul of Music API

Minimal Express API starter.

## Run locally

```sh
npm install
npm run dev
```

The server listens on port `3000` by default. Set `PORT` to use another port.
Use `npm start` to run the server without watch mode.

## Endpoints

- `GET /health` — returns `{ "status": "ok" }`
- `GET /api/songs/search?q=<term>` — searches Deezer and returns up to 25 songs that have a preview.
  Each song looks like `{ deezerId, title, artist, cover, preview }`.
- `GET /api/songs/:id` — returns one song by its Deezer id, in the same shape.

Errors are returned as `{ "error": "..." }`:

- `400` — missing search term, or an id that is not a number
- `404` — no song with that Deezer id
- `502` — Deezer did not respond or returned an error
