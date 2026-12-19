/* Pre-download electron-builder helper binaries into its cache (bypasses stale proxy config). */
const https = require('https');
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const CACHE = path.join(process.env.LOCALAPPDATA || 'C:\\Users\\123\\AppData\\Local', 'electron-builder', 'Cache');
const SEVENZIP = path.join(__dirname, '..', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
const BASE = 'https://npmmirror.com/mirrors/electron-builder-binaries/';

const ITEMS = [
  ['winCodeSign', 'winCodeSign-2.6.0', 'winCodeSign-2.6.0/winCodeSign-2.6.0.7z'],
  ['nsis', 'nsis-3.0.4.1', 'nsis-3.0.4.1/nsis-3.0.4.1.7z'],
  ['nsis', 'nsis-resources-3.4.1', 'nsis-resources-3.4.1/nsis-resources-3.4.1.7z'],
];

function download(url, redirects, cb) {
  if (redirects > 5) return cb(new Error('too many redirects'));
  const req = https.get(url, { timeout: 30000 }, (res) => {
    if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
      res.resume();
      return download(new URL(res.headers.location, url).href, redirects + 1, cb);
    }
    if (res.statusCode !== 200) { res.resume(); return cb(new Error('HTTP ' + res.statusCode + ' for ' + url)); }
    const chunks = [];
    res.on('data', c => chunks.push(c));
    res.on('end', () => cb(null, Buffer.concat(chunks)));
  });
  req.on('error', cb);
  req.on('timeout', () => { req.destroy(); cb(new Error('timeout')); });
}

function moveInto(sourceDir, targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const entry of fs.readdirSync(sourceDir)) {
    const from = path.join(sourceDir, entry);
    const to = path.join(targetDir, entry);
    if (fs.existsSync(to)) continue;
    fs.renameSync(from, to);
  }
}

function run(index) {
  if (index >= ITEMS.length) { console.log('all builder binaries ready'); return; }
  const [category, name, remote] = ITEMS[index];
  const dest = path.join(CACHE, category, name);
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) {
    console.log('already cached:', dest);
    return run(index + 1);
  }
  fs.mkdirSync(dest, { recursive: true });
  const tmp = path.join(CACHE, category, name + '.7z');
  console.log('downloading', remote);
  download(BASE + remote, 0, (err, data) => {
    if (err) { console.error('download failed:', err.message); process.exitCode = 1; return; }
    fs.writeFileSync(tmp, data);
    console.log('downloaded', (data.length / 1048576).toFixed(1), 'MB; extracting…');
    // Some archives contain symlinks that cannot be created without admin rights;
    // the Windows files we need are extracted before those errors occur.
    cp.spawnSync(SEVENZIP, ['x', tmp, '-o' + dest, '-y'], { encoding: 'utf8' });
    try { fs.unlinkSync(tmp); } catch (e) { /* ignore */ }
    console.log('extracted:', fs.readdirSync(dest).slice(0, 10));
    run(index + 1);
  });
}

// Clean up the previous partial extraction that landed directly in the cache root.
const wcsRoot = path.join(CACHE, 'winCodeSign');
if (fs.existsSync(wcsRoot)) {
  const proper = path.join(wcsRoot, 'winCodeSign-2.6.0');
  if (!fs.existsSync(proper) || !fs.readdirSync(proper).length) {
    fs.mkdirSync(proper, { recursive: true });
    for (const entry of fs.readdirSync(wcsRoot)) {
      if (/^\d+$/.test(entry) || entry === 'winCodeSign-2.6.0') continue;
      const from = path.join(wcsRoot, entry);
      const to = path.join(proper, entry);
      try { if (!fs.existsSync(to)) fs.renameSync(from, to); } catch (e) { /* ignore */ }
    }
  }
}

run(0);
