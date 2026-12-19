/* Build Windows installers with a clean environment (mirrors, no stale proxy). */
const cp = require('child_process');
const path = require('path');

const env = Object.assign({}, process.env);
delete env.ELECTRON_RUN_AS_NODE;
delete env.ELECTRON_RUN_AS_NODE_;
delete env.HTTP_PROXY;
delete env.HTTPS_PROXY;
delete env.http_proxy;
delete env.https_proxy;
env.ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/';
env.ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/';

const cwd = path.join(__dirname, '..');
const cli = path.join(cwd, 'node_modules', 'electron-builder', 'cli.js');
const args = [cli, '--win', '--x64'].concat(process.argv.slice(2));
const child = cp.spawn(process.execPath, args, { cwd, env, stdio: 'inherit' });
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code === null ? 0 : code);
});
