const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
app.use(express.static("public"));
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const rooms = new Map();

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function roomState(room) {
  return {
    type: "state",
    players: [...room.players.values()].map(p => ({
      id: p.id, x: p.x, y: p.y, hp: p.hp, facing: p.facing
    }))
  };
}
wss.on("connection", ws => {
  let room = null, player = null;
  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "join") {
      const code = String(msg.room || "").trim().toUpperCase().slice(0, 12);
      if (!code) return send(ws, { type: "error", message: "Oda kodu gerekli." });
      if (!rooms.has(code)) rooms.set(code, { players: new Map() });
      room = rooms.get(code);
      if (room.players.size >= 2) return send(ws, { type: "error", message: "Oda dolu." });
      player = { id: Math.random().toString(36).slice(2), x: room.players.size ? 650 : 150,
        y: 300, hp: 100, facing: room.players.size ? -1 : 1, input: {}, attackUntil: 0 };
      room.players.set(player.id, player);
      send(ws, { type: "joined", id: player.id, room: code });
      for (const p of room.players.keys()) {
        const client = [...wss.clients].find(c => c._playerId === p);
        if (client) send(client, roomState(room));
      }
      ws._playerId = player.id;
      return;
    }
    if (msg.type === "input" && player && room) {
      player.input = {
        left: !!msg.left, right: !!msg.right, hit: !!msg.hit
      };
    }
  });
  ws.on("close", () => {
    if (room && player) {
      room.players.delete(player.id);
      for (const c of wss.clients) if (c._room === room) send(c, roomState(room));
      if (!room.players.size) {
        for (const [key, value] of rooms) if (value === room) rooms.delete(key);
      }
    }
  });
  const original = ws.emit;
  ws.on("message", () => {
    if (room) ws._room = room;
  });
});
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.players.size !== 2) continue;
    const players = [...room.players.values()];
    for (const p of players) {
      if (p.input.left) { p.x -= 5; p.facing = -1; }
      if (p.input.right) { p.x += 5; p.facing = 1; }
      p.x = Math.max(40, Math.min(760, p.x));
      if (p.input.hit && Date.now() > p.attackUntil) {
        p.attackUntil = Date.now() + 420;
        const enemy = players.find(e => e !== p);
        if (Math.abs(enemy.x - p.x) < 115) enemy.hp = Math.max(0, enemy.hp - 8);
      }
    }
    for (const c of wss.clients) if (c._room === room) send(c, roomState(room));
  }
}, 50);
const port = process.env.PORT || 3000;
server.listen(port, () => console.log("Golge Arenasi server listening on " + port));