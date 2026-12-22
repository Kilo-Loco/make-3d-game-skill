#!/usr/bin/env node
/* Plays a game built from the starter in a real Chrome and reports what broke.
   node check.mjs path/to/index.html [--out dir] [--rounds 3] [--query "q=1"]
   No packages needed: Node 22+ and an installed Chrome (or CHROME=/path/to/chrome).
   Fails on: console errors, a game that never gets ready, NaN positions, rounds that never end. */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename, resolve, extname, sep } from 'node:path';

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const file = resolve(args[0] && !args[0].startsWith('--') ? args[0] : 'index.html'), root = dirname(file), out = resolve(opt('out', join(tmpdir(), 'game-check'))), rounds = +opt('rounds', 3), query = opt('query', '');
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
if (!existsSync(file)) { console.error('No such file: ' + file); process.exit(2); }
if (!chrome) { console.error('No Chrome found. Set CHROME=/path/to/chrome'); process.exit(2); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const server = createServer(async (q, r) => { const p = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p !== root && !p.startsWith(root + sep)) { r.writeHead(403).end(); return; } try { const d = await readFile(p); r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(d); } catch { r.writeHead(404).end(); } });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/${basename(file)}?${query}`;
await mkdir(out, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'game-chrome-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
process.on('exit', () => proc.kill());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [], notes = {};
let ws;
async function finish(code) { try { ws?.close(); } catch { /* closing anyway */ } proc.kill(); server.close(); await sleep(300); await rm(profile, { recursive: true, force: true }).catch(() => {}); process.exit(code); }
try {
  const base = await new Promise((ok, no) => { let s = ''; proc.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/([^/]+)\//); if (m) ok('http://' + m[1]); }); setTimeout(() => no(new Error('Chrome did not start')), 20000); });
  const page = (await (await fetch(base + '/json')).json()).find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, no) => { ws.onopen = r; ws.onerror = () => no(new Error('No connection to Chrome')); });
  let id = 0; const wait = new Map(), send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split('\n').slice(0, 3).join(' '));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) { const t = m.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 900); if (m.params.type === 'error') problems.push('console error: ' + t); else (notes.warnings ??= []).push(t.slice(0, 200)); }
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.endsWith('favicon.ico')) problems.push(`${m.params.response.status} ${m.params.response.url}`); };
  const js = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); const p = join(out, name + '.jpg'); await writeFile(p, Buffer.from(r.data, 'base64')); (notes.screenshots ??= []).push(p); };
  const view = (width, height, mobile = false) => Promise.all([send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }), send('Emulation.setTouchEmulationEnabled', { enabled: mobile })]);
  const load = async () => { await send('Page.navigate', { url }); for (let i = 0; i < 450; i++) { await sleep(200); if (await js('!!window.GAME?.ready').catch(() => false)) return true; } problems.push('never became ready (window.GAME missing after 90 s). Button says: ' + await js("document.getElementById('play')?.textContent").catch(() => '?')); return false; };
  // move game time on without waiting for it, then let two real frames draw
  const ahead = async sec => { await js(`(async()=>{for(let i=0;i<${Math.round(sec * 60)};i++)GAME.step(1/60);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})()`); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Network.enable')]);
  await view(1600, 900); const t0 = Date.now();
  if (await load()) {
    notes.loadSeconds = +((Date.now() - t0) / 1000).toFixed(1); await ahead(2.5); await shot('1-title');
    await js('GAME.setAuto(true);GAME.begin(1)'); await sleep(600); await ahead(1); await shot('2-countdown'); await ahead(5); await shot('3-play'); await ahead(3); await shot('4-play');
    Object.assign(notes, await js(`(async()=>{let n=0,t=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r()};requestAnimationFrame(f)});const i=GAME.renderer.info;return{fps:Math.round(n/2),resolution:GAME.post.info(),scale:+GAME.post.scale.toFixed(2),drawCalls:i.render.calls,triangles:i.render.triangles,programs:i.programs.length}})()`));
    // fast-forward whole rounds with the AI at the controls: finds dead ends, NaN and leaks
    notes.rounds = []; for (let r = 1; r <= rounds; r++) { const res = await js(`(()=>{const G=GAME;G.setAuto(true);G.begin(${r});let bad='',n=0,peak=0;for(;n<60*300&&G.game.mode==='play';n++){G.step(1/60);peak=Math.max(peak,G.debris.length);if(n%30===0)for(const c of G.cast())if(![c.pos.x,c.pos.y,c.pos.z].every(Number.isFinite)){bad='NaN position at '+(n/60).toFixed(1)+' s';break}if(bad)break}return{round:${r},seconds:Math.round(n/60),ended:G.game.mode==='over',won:G.game.result?.won??null,title:G.game.result?.title??null,peakDebris:peak,bad}})()`); notes.rounds.push(res); if (res.bad) problems.push(`round ${r}: ${res.bad}`); else if (!res.ended) problems.push(`round ${r}: no result after 5 minutes of play`); }
    await ahead(0); await shot('5-over');
    await js('GAME.toTitle();GAME.cam.lock=null;GAME.watch()'); await ahead(4); await shot('6-watch');
    await view(390, 844, true); if (await load()) { await ahead(1.5); await shot('7-phone-title'); await js('GAME.setAuto(true);GAME.begin(1)'); await sleep(600); await ahead(6.5); await shot('8-phone-play'); }
  }
} catch (e) { problems.push('check failed: ' + e.message); }
console.log(JSON.stringify({ ok: !problems.length, problems: [...new Set(problems)], ...notes }, null, 1));
await finish(problems.length ? 1 : 0);
