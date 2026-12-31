'use strict';
// Tiny headless-Chrome driver (no packages needed): used by the scripts in this folder.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const CANDIDATES = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function launch({ w = 1280, h = 720, query = '', gpu = false } = {}) {
  const exe = CANDIDATES.find(p => p && fs.existsSync(p)), dir = fs.mkdtempSync(path.join(fs.existsSync('E:/ArtTools/tmp') ? 'E:/ArtTools/tmp' : os.tmpdir(), 'deveye-'));
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, `--window-size=${w},${h}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars', ...(process.env.FLAGS || '').split(' ').filter(Boolean), ...(gpu ? [] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsurl = await new Promise((ok, no) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/[^\s]+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('chrome did not start ' + b)), 20000); });
  const base = 'http://' + new URL(wsurl).host, tab = (await (await fetch(base + '/json')).json()).find(t => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = {}, errors = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const p = wait[d.id]; delete wait[d.id]; d.error ? p[1](new Error(d.error.message)) : p[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; errors.push((e.exception && e.exception.description || e.text) + ` @${e.url}:${e.lineNumber + 1}`); } else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map(a => a.value || a.description).join(' ')); };
  const send = (method, params = {}) => new Promise((a, b) => { wait[++id] = [a, b]; ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(path.join(__dirname, '..', process.env.PAGE || 'index.html')).href + query }); await sleep(1200);
  for (let i = 0; i < 300; i++) { const r = await send('Runtime.evaluate', { expression: "location.href !== 'about:blank' && document.readyState === 'complete'", returnByValue: true }).catch(() => 0); if (r && r.result && r.result.value) break; await sleep(100); } // the game lies on a slower disk now
  const codes = { Space: 32, Enter: 13, Escape: 27, Tab: 9, ShiftLeft: 16 };
  const api = {
    errors, sleep, send,
    async scripts() { const L = []; const o = ws.onmessage; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Debugger.scriptParsed') L.push(d.params); else o(m); }; await send('Debugger.enable'); await sleep(400); ws.onmessage = o; return L; },
    async eval(expression) { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description); return r.result.value; },
    async shot(file) { const r = await send('Page.captureScreenshot', { format: file.endsWith('jpg') ? 'jpeg' : 'png', ...(file.endsWith('jpg') ? { quality: 88 } : {}) }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
    down: c => send('Input.dispatchKeyEvent', { type: 'rawKeyDown', code: c, key: c, windowsVirtualKeyCode: codes[c] || c.charCodeAt(3) }),
    up: c => send('Input.dispatchKeyEvent', { type: 'keyUp', code: c, key: c, windowsVirtualKeyCode: codes[c] || c.charCodeAt(3) }),
    async press(c, ms = 60) { await api.down(c); await sleep(ms); await api.up(c); },
    async close() { try { await send('Browser.close'); } catch { } proc.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 12, retryDelay: 200 }); } catch { } },
  };
  return api;
}
module.exports = { launch, sleep };
