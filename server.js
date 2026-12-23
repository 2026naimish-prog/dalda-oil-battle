const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.use(express.static("public"));
const rooms = new Map();
const publicQueue = [];
const makeCode = () => crypto.randomBytes(3).toString("hex").toUpperCase();
function state(room) { return { players: [...room.players.values()], started: room.started }; }
function joinRoom(socket, room, name) {
  if (room.players.size >= 2) return socket.emit("notice", "Room is full.");
  socket.join(room.code); room.players.set(socket.id, { id: socket.id, name, x: room.players.size ? 7 : -7, z: 0, yaw: room.players.size ? Math.PI : 0, hp: 100, score: 0, color: room.players.size ? "#e75b4f" : "#3b8ee8" });
  socket.data.room = room.code; io.to(room.code).emit("roomState", { code: room.code, ...state(room) });
  if (room.players.size === 2) { room.started = true; io.to(room.code).emit("matchStart"); }
}
io.on("connection", socket => {
  socket.on("createPrivate", name => {
    const code = makeCode(); const room = { code, players: new Map(), started: false, private: true };
    rooms.set(code, room); joinRoom(socket, room, name || "Player 1");
  });
  socket.on("joinPrivate", ({code, name}) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room || !room.private) return socket.emit("notice", "Room code not found.");
    joinRoom(socket, room, name || "Player 2");
  });
  socket.on("findPublic", name => {
    let room = [...rooms.values()].find(r => !r.private && r.players.size === 1 && !r.started);
    if (!room) { room = { code: makeCode(), players: new Map(), started: false, private: false }; rooms.set(room.code, room); }
    joinRoom(socket, room, name || "Rival");
  });
  socket.on("input", input => {
    const room = rooms.get(socket.data.room); const p = room?.players.get(socket.id);
    if (!room || !p || !room.started) return;
    p.x = Math.max(-13, Math.min(13, Number(input.x) || 0));
    p.z = Math.max(-13, Math.min(13, Number(input.z) || 0));
    p.yaw = Number(input.yaw) || 0;
    io.to(room.code).emit("snapshot", state(room));
  });
  socket.on("spray", () => {
    const room = rooms.get(socket.data.room); const p = room?.players.get(socket.id);
    if (!room || !p || !room.started) return;
    const target = [...room.players.values()].find(x => x.id !== socket.id);
    if (!target) return;
    const d = Math.hypot(p.x-target.x, p.z-target.z);
    const angle = Math.atan2(target.z-p.z, target.x-p.x);
    const diff = Math.abs(Math.atan2(Math.sin(angle-p.yaw), Math.cos(angle-p.yaw)));
    if (d < 9 && diff < .85) {
      target.hp = Math.max(0, target.hp-8); p.score += 8;
      io.to(room.code).emit("hit", { attacker:p.id, target:target.id, hp:target.hp });
      io.to(room.code).emit("snapshot", state(room));
      if (target.hp <= 0) { room.started=false; io.to(room.code).emit("matchOver", { winner:p.name, score:p.score }); }
    }
  });
  socket.on("disconnect", () => {
    const code = socket.data.room, room = rooms.get(code);
    if (room) { room.players.delete(socket.id); io.to(code).emit("notice","Opponent disconnected."); io.to(code).emit("roomState",{code,...state(room)}); if (!room.players.size) rooms.delete(code); }
  });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Dalda Oil Battle listening on "+PORT));
