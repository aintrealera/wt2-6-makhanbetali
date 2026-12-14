const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

// Очередь записи, чтобы параллельные запросы не перезаписали друг друга
let writeQueue = Promise.resolve();

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readHistory() {
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('History file content is not an array');
    }
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

function appendCalculation(input, result) {
  const entry = {
    id: crypto.randomUUID(),
    input,
    result,
    createdAt: new Date().toISOString(),
  };

  const task = writeQueue.then(async () => {
    await ensureDataDir();
    const history = await readHistory();
    // Добавляем в начало (newest first), чтобы было удобно отдавать
    history.unshift(entry);
    await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
    return entry;
  });

  // Обновляем хвост очереди, но не ломаем очередь, если одна запись упала
  writeQueue = task.catch(() => {});
  return task;
}

function clearHistory() {
  const task = writeQueue.then(async () => {
    await ensureDataDir();
    await fs.writeFile(HISTORY_FILE, '[]', 'utf8');
  });

  writeQueue = task.catch(() => {});
  return task;
}

module.exports = {
  readHistory,
  appendCalculation,
  clearHistory,
};