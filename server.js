import express from "express";
import http from "http";
import { Server } from "socket.io";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const API_KEY = "YOUR_API_KEY";

// Tambah sampai 800 saham jika mau
const TICKERS = ["BBCA", "BBRI", "BMRI", "TLKM", "ASII"];

async function getData(symbol) {
  try {
    const res = await axios.get(
      `https://api.goapi.io/idx/${symbol}?apikey=${API_KEY}`
    );
    return res.data;
  } catch (err) {
    return null;
  }
}

io.on("connection", (socket) => {
  console.log("User connected");

  setInterval(async () => {
    let results = [];

    for (let ticker of TICKERS) {
      const data = await getData(ticker);
      if (!data) continue;

      const gap =
        ((data.lastPrice - data.yesterdayClose) /
          data.yesterdayClose) *
        100;

      if (gap > 0) {
        results.push({
          ticker,
          last: data.lastPrice,
          gap: gap.toFixed(2),
          volume: data.volume
        });
      }
    }

    results.sort((a, b) => b.gap - a.gap);
    socket.emit("update", results);
  }, 5000);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
