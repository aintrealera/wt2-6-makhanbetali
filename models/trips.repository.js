const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'trips.json');
let writeQueue = Promise.resolve();

async function ensureFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

async function writeAll(items) {
  const op = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
  });
  writeQueue = op.catch(() => {});
  return op;
}

async function findAll() { return readAll(); }
async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) || null;
}
async function create(item) {
  const items = await readAll();
  items.push(item);
  await writeAll(items);
  return item;
}
async function update(id, updatedItem) {
  const items = await readAll();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  items[idx] = updatedItem;
  await writeAll(items);
  return updatedItem;
}
async function remove(id) {
  const items = await readAll();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  await writeAll(next);
  return true;
}

module.exports = { findAll, findById, create, update, remove };