import { Router } from "express";

const DEEZER_API = "https://api.deezer.com";
const DEEZER_TIMEOUT_MS = 5000;

const router = Router();

// Error we throw when Deezer cannot be reached or answers with an error.
class DeezerError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

// Calls the Deezer API and returns the parsed JSON body.
async function fetchFromDeezer(path) {
  let response;
  try {
    response = await fetch(`${DEEZER_API}${path}`, {
      signal: AbortSignal.timeout(DEEZER_TIMEOUT_MS),
    });
  } catch {
    throw new DeezerError("Deezer is not responding. Please try again later.");
  }

  if (!response.ok) {
    throw new DeezerError(`Deezer returned an error (HTTP ${response.status}).`);
  }

  const data = await response.json();

  // Deezer sometimes answers with HTTP 200 but puts an error in the body.
  if (data.error) {
    // Code 800 means "no data": the requested song does not exist.
    if (data.error.code === 800) {
      throw new DeezerError("Song not found.", 404);
    }
    throw new DeezerError(`Deezer returned an error: ${data.error.message}`);
  }

  return data;
}

// Keeps only the fields our app needs from a Deezer track.
function toSong(track) {
  return {
    deezerId: track.id,
    title: track.title,
    artist: track.artist?.name ?? null,
    cover: track.album?.cover_medium ?? null,
    preview: track.preview || null,
  };
}

// GET /api/songs/search?q=adele
router.get("/search", async (request, response) => {
  const query = (request.query.q ?? "").toString().trim();

  if (!query) {
    return response
      .status(400)
      .json({ error: "Please provide a search term, for example ?q=adele" });
  }

  try {
    const data = await fetchFromDeezer(
      `/search?q=${encodeURIComponent(query)}`,
    );
    const songs = data.data.map(toSong).filter((song) => song.preview);
    response.json(songs);
  } catch (error) {
    response.status(error.status ?? 500).json({ error: error.message });
  }
});

// GET /api/songs/3135556
router.get("/:id", async (request, response) => {
  const { id } = request.params;

  if (!/^\d+$/.test(id)) {
    return response
      .status(400)
      .json({ error: "The song id must be a number, for example /api/songs/3135556" });
  }

  try {
    const track = await fetchFromDeezer(`/track/${id}`);
    response.json(toSong(track));
  } catch (error) {
    response.status(error.status ?? 500).json({ error: error.message });
  }
});

export default router;
