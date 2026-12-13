import express from "express";
import songsRouter from "./routes/songs.js";

const app = express();
const port = process.env.PORT ?? 3000;

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/songs", songsRouter);

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
