const http = require("http");
const { WebSocketServer, WebSocket } = require("ws");

const port = process.env.PORT || 8080;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("ok");
});
const wss = new WebSocketServer({ server });
const rooms = new Map();

wss.on("connection", (ws, req) => {
  const room = new URL(req.url, "http://x").searchParams.get("room") || "default";
  if (!rooms.has(room)) rooms.set(room, new Set());
  const peers = rooms.get(room);
  peers.add(ws);
  ws.on("message", (data, isBinary) => {
    for (const p of peers) {
      if (p !== ws && p.readyState === WebSocket.OPEN) p.send(data, { binary: isBinary });
    }
  });
  ws.on("close", () => {
    peers.delete(ws);
    if (!peers.size) rooms.delete(room);
  });
});

server.listen(port, "0.0.0.0", () => console.log(`relay listening on ${port}`));
