import { createServer } from "node:http";

// Keep both local entry points on the same origin for cookies, cart storage
// and the one in-memory database. Never forward a form from a stale live tab.
export function demoEntry() {
  return createServer((req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end();
      return;
    }
    const path = req.url?.startsWith("/") ? req.url : "/";
    res.writeHead(302, { Location: "http://127.0.0.1:3001" + path });
    res.end();
  });
}
