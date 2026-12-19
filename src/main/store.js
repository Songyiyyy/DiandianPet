const fs = require('fs');
const path = require('path');
const { app } = require('electron');

let file = null;

function init() {
  if (file) return;
  const dir = app.getPath('userData');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  file = path.join(dir, 'data.json');
  if (!fs.existsSync(file)) fs.writeFileSync(file, '{}', 'utf8');
}

function read() {
  init();
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) || {};
  } catch (e) {
    return {};
  }
}

function write(obj) {
  init();
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}

function get(key, def) {
  const data = read();
  return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : def;
}

function set(key, value) {
  const data = read();
  data[key] = value;
  write(data);
}

module.exports = { get, set, read, write, init };
