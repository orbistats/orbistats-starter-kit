import { createServer } from "node:http";

const { ORBISTATS_BASE_URL: base, ORBISTATS_KEY: key, PORT = 3000 } = process.env;
if (!base || !key) throw new Error("Set ORBISTATS_BASE_URL and ORBISTATS_KEY");

const escape = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

createServer(async (req, res) => {
  try {
    const reply = await fetch(`${base}/api/customer/provider-data?limit=50&since=0`, { headers: { "X-Customer-Key": key } });
    if (!reply.ok) throw new Error(`HTTP ${reply.status}`);
    const body = await reply.json();
    const rows = (body.messages ?? []).map(({ data = {} }) =>
      `<tr><td>${escape(data.name)}</td><td>${escape(data.score?.totalHomeScore)} - ${escape(data.score?.totalAwayScore)}</td></tr>`);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><meta http-equiv="refresh" content="30"><title>Orbistats Scores</title><h1>Scores</h1><table>${rows.join("") || "<tr><td>No data</td></tr>"}</table>`);
  } catch (error) {
    console.error(error.message);
    res.writeHead(502).end("Could not load data");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}`));
