require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mqtt = require("mqtt");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const db = new Database("classroom.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS readings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room TEXT, metric TEXT, value REAL, ts INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_room ON readings(room, metric, ts);
`);

const state = {};

const client = mqtt.connect(`mqtt://${process.env.MQTT_BROKER}:${process.env.MQTT_PORT}`);
client.on("connect", () => client.subscribe("classroom/#"));
client.on("message", (topic, payload) => {
  const parts = topic.split("/");
  if (parts.length < 3) return;
  const [, room, metric] = parts;
  const value = parseFloat(payload.toString());
  if (!state[room]) state[room] = {};
  state[room][metric] = value;
  db.prepare("INSERT INTO readings(room,metric,value,ts) VALUES(?,?,?,?)").run(room, metric, value, Date.now());
  io.emit("update", { room, metric, value });
});

app.use(express.static(path.join(__dirname, "public")));
app.get("/api/state", (req, res) => res.json(state));
app.get("/api/history/:room", (req, res) => {
  const rows = db.prepare(
    "SELECT metric, value, ts FROM readings WHERE room=? ORDER BY ts DESC LIMIT 200"
  ).all(req.params.room);
  res.json(rows);
});

server.listen(process.env.PORT || 3000, () =>
  console.log(`[smart-classroom] Dashboard at http://localhost:${process.env.PORT || 3000}`)
);
