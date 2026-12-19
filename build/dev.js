/* Dev launcher: clears ELECTRON_RUN_AS_NODE so Electron starts as a GUI app. */
const cp = require('child_process');
const path = require('path');

const env = Object.assign({}, process.env);
delete env.ELECTRON_RUN_AS_NODE;
delete env.ELECTRON_RUN_AS_NODE_;

const electron = require('electron');
const cwd = path.join(__dirname, '..');
const args = process.argv.slice(2);
const child = cp.spawn(electron, [cwd].concat(args), { cwd, env, stdio: 'inherit' });
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code === null ? 0 : code);
});
