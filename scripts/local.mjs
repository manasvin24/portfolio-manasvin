import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import './build.mjs';

const { default: worker } = await import('../dist/server/index.js');
mkdirSync('.local', { recursive: true, mode: 0o700 });
const db = new DatabaseSync('.local/visitors.sqlite');
if (!db.prepare('PRAGMA user_version').get().user_version) {
  const schema = readFileSync('drizzle/0000_portfolio_visits.sql', 'utf8');
  db.exec(`BEGIN; ${schema} PRAGMA user_version = 1; COMMIT;`);
}

const store = {
  view(day, country) {
    db.prepare('INSERT INTO daily_page_views(day_utc,country,views) VALUES(?,?,1) ON CONFLICT(day_utc,country) DO UPDATE SET views=views+1').run(day, country);
  },
  hello(day, country, name) {
    db.prepare('INSERT OR IGNORE INTO visitor_hellos(day_utc,country,name) VALUES(?,?,?)').run(day, country, name);
  }
};

const port = Number(process.env.PORT || 5173);
const hosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
createServer(async (req, res) => {
  const { method, headers, url } = req;
  if (!hosts.has(headers.host) || !url.startsWith('/')) return res.writeHead(400).end();
  try {
    const body = method === 'POST' ? req : undefined;
    const request = new Request(`http://${headers.host}${url}`, { method, headers, body, duplex: 'half' });
    const response = await worker.fetch(request, store);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
