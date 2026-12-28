// API für die Oberflächen-Tests: echte App-Logik auf einer Datenbank im Speicher.
// POST /e2e/reset setzt alles auf die Beispieldaten zurück und liefert ein frisches Token (nur hier, nicht in der echten API).
import http from 'node:http';
import { openDatabase } from '../../api/src/db/index.js';
import { createApp } from '../../api/src/app.js';
import { seed } from './seed.mjs';

const PORT = Number(process.env.E2E_API_PORT || 3101);
let db = null;
let app = null;

function reset() {
  db?.close();
  db = openDatabase(':memory:');
  const token = seed(db);
  app = createApp(db, { corsOrigins: [] });
  return token;
}
reset();

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/e2e/reset') {
    const token = reset();
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ token }));
  }
  app(req, res);
}).listen(PORT, '127.0.0.1', () => console.log(`E2E-API auf http://127.0.0.1:${PORT}`));
