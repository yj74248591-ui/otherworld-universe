const MAX_DISTANCE = 100;
const MAX_COORDINATE = 270;
const MAX_NAME_LENGTH = 20;
const MIN_STATE_INTERVAL_MS = 450;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/moon") {
      return new Response("Otherworld Moon multiplayer is running.", { status: 200 });
    }
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }
    const origin = request.headers.get("Origin");
    if (env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN) {
      return new Response("Origin not allowed", { status: 403 });
    }
    const id = env.MOON_WORLD.idFromName("shared-moon-world-v1");
    return env.MOON_WORLD.get(id).fetch(request);
  }
};

export class MoonWorld {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.maxPlayers = Math.max(2, Math.min(8, Number(env.MAX_PLAYERS) || 8));
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }
    const sockets = this.ctx.getWebSockets();
    if (sockets.length >= this.maxPlayers) {
      return new Response(JSON.stringify({ error: "room_full", maxPlayers: this.maxPlayers }), {
        status: 503,
        headers: { "Content-Type": "application/json" }
      });
    }

    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: null, name: "", x: 0, z: 0, yaw: 0, lastStateAt: 0, visible: [] });
    this.send(server, { type: "connected", maxPlayers: this.maxPlayers, visibleRadius: MAX_DISTANCE });
    return new Response(null, { status: 101, webSocket: client });
  }

  readPlayer(socket) {
    try {
      const data = socket.deserializeAttachment();
      return data && typeof data.id === "string" ? data : null;
    } catch {
      return null;
    }
  }

  send(socket, payload) {
    try {
      socket.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  sendLeaveToAll(id) {
    if (!id) return;
    for (const socket of this.ctx.getWebSockets()) {
      const player = this.readPlayer(socket);
      if (!player) continue;
      const visible = new Set(player.visible || []);
      if (visible.has(id)) {
        visible.delete(id);
        player.visible = [...visible];
        socket.serializeAttachment(player);
        this.send(socket, { type: "player:leave", id });
      }
    }
  }

  webSocketMessage(socket, message) {
    if (typeof message !== "string" || message.length > 1024) return;
    let data;
    try { data = JSON.parse(message); } catch { return; }
    if (!data || typeof data.type !== "string") return;

    let player = this.readPlayer(socket);
    if (data.type === "hello") {
      if (player?.id) return;
      const name = String(data.name || "탐험가").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, MAX_NAME_LENGTH) || "탐험가";
      const all = this.ctx.getWebSockets();
      if (all.filter((ws) => this.readPlayer(ws)).length >= this.maxPlayers) {
        this.send(socket, { type: "error", code: "room_full", message: "달 탐사 공간이 가득 찼습니다." });
        socket.close(1013, "Room full");
        return;
      }
      const spawnPoints = [[0,0],[6,0],[-6,0],[0,6],[0,-6],[6,6],[-6,6],[6,-6]];
      const spawn = spawnPoints[Math.min(all.filter((ws) => this.readPlayer(ws)).length, spawnPoints.length - 1)];
      player = { id: crypto.randomUUID(), name, x: spawn[0], z: spawn[1], yaw: 0, lastStateAt: 0, visible: [] };
      socket.serializeAttachment(player);
      const snapshot = [];
      for (const otherSocket of all) {
        if (otherSocket === socket) continue;
        const other = this.readPlayer(otherSocket);
        if (!other) continue;
        const distance = Math.hypot(other.x - player.x, other.z - player.z);
        if (distance <= MAX_DISTANCE) {
          snapshot.push({ id: other.id, name: other.name, x: other.x, z: other.z, yaw: other.yaw });
          const visible = new Set(other.visible || []);
          visible.add(player.id);
          other.visible = [...visible];
          otherSocket.serializeAttachment(other);
          this.send(otherSocket, { type: "player:join", player: { id: player.id, name: player.name, x: player.x, z: player.z, yaw: 0 } });
          player.visible.push(other.id);
        }
      }
      socket.serializeAttachment(player);
      this.send(socket, { type: "welcome", id: player.id, x: player.x, z: player.z, players: snapshot, maxPlayers: this.maxPlayers, visibleRadius: MAX_DISTANCE });
      return;
    }

    if (!player?.id) return;
    if (data.type !== "state") return;

    const now = Date.now();
    if (now - player.lastStateAt < MIN_STATE_INTERVAL_MS) return;
    const x = Number(data.x);
    const z = Number(data.z);
    const yaw = Number(data.yaw);
    if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(yaw)) return;
    if (Math.abs(x) > MAX_COORDINATE || Math.abs(z) > MAX_COORDINATE) return;

    player.x = x;
    player.z = z;
    player.yaw = yaw;
    player.lastStateAt = now;
    socket.serializeAttachment(player);

    const visibleToSender = new Set(player.visible || []);
    for (const otherSocket of this.ctx.getWebSockets()) {
      if (otherSocket === socket) continue;
      const other = this.readPlayer(otherSocket);
      if (!other) continue;
      const distance = Math.hypot(other.x - player.x, other.z - player.z);
      const otherVisible = new Set(other.visible || []);
      if (distance <= MAX_DISTANCE) {
        const stateForOther = { id: player.id, name: player.name, x, z, yaw };
        this.send(otherSocket, { type: "player:state", player: stateForOther });
        if (!otherVisible.has(player.id)) {
          otherVisible.add(player.id);
          this.send(otherSocket, { type: "player:join", player: stateForOther });
        }
        other.visible = [...otherVisible];
        otherSocket.serializeAttachment(other);

        const stateForSender = { id: other.id, name: other.name, x: other.x, z: other.z, yaw: other.yaw };
        this.send(socket, { type: "player:state", player: stateForSender });
        if (!visibleToSender.has(other.id)) {
          visibleToSender.add(other.id);
          this.send(socket, { type: "player:join", player: stateForSender });
        }
      } else {
        if (otherVisible.has(player.id)) {
          otherVisible.delete(player.id);
          this.send(otherSocket, { type: "player:leave", id: player.id });
          other.visible = [...otherVisible];
          otherSocket.serializeAttachment(other);
        }
        if (visibleToSender.has(other.id)) {
          visibleToSender.delete(other.id);
          this.send(socket, { type: "player:leave", id: other.id });
        }
      }
    }
    player.visible = [...visibleToSender];
    socket.serializeAttachment(player);
  }

  webSocketClose(socket) {
    const player = this.readPlayer(socket);
    if (player?.id) this.sendLeaveToAll(player.id);
  }

  webSocketError(socket) {
    const player = this.readPlayer(socket);
    if (player?.id) this.sendLeaveToAll(player.id);
  }
}
