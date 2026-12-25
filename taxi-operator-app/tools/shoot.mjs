import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = resolve(import.meta.dirname, '..');
const concepts = ['1-the-gate', '2-the-day-is-a-road', '3-the-app-that-talks', '4-the-key-board', '5-every-trip-is-a-poster'];
const views = [
  ...[1, 2, 3].flatMap((moment) => [
    { name: `${moment}-light`, query: `moment=${moment}` },
    { name: `${moment}-dark`, query: `moment=${moment}&theme=dark` },
  ]),
  { name: 'hindi', query: 'moment=1&lang=hi' },
];
const only = process.argv.slice(2);
const shots = concepts.filter((concept) => !only.length || only.includes(concept)).flatMap((concept) => views.map((view) => ({ concept, ...view })));
const profile = mkdtempSync(join(tmpdir(), 'shoot-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', 'about:blank']);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

let port;
for (let i = 0; i < 60 && !port; i++) {
  await sleep(250);
  try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}

async function shoot({ concept, name, query }) {
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  let id = 0;
  const waiting = new Map();
  socket.onmessage = (event) => { const message = JSON.parse(event.data); waiting.get(message.id)?.(message); };
  const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: `file://${root}/concepts/${concept}/index.html?${query}&bare&shot=1&still` });
  await sleep(8000);
  const { result } = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync(join(root, 'media', concept), { recursive: true });
  writeFileSync(join(root, 'media', concept, `${name}.png`), Buffer.from(result.data, 'base64'));
  send('Page.close');
}

const withLimit = (shot) => Promise.race([shoot(shot), sleep(25000).then(() => { throw new Error(`timed out: ${shot.concept} ${shot.name}`); })]);
const failed = [];
for (let i = 0; i < shots.length; i += 7) {
  const results = await Promise.allSettled(shots.slice(i, i + 7).map(withLimit));
  failed.push(...results.filter((result) => result.status === 'rejected').map((result) => result.reason.message));
}
chrome.kill();
if (failed.length) console.error(failed.join('\n'));
process.exit(failed.length ? 1 : 0);
