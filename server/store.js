import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// DATA_DIR can point to a mounted persistent disk in production; defaults to ./data.
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../data');
const storePath = path.join(dataDir, 'store.json');

const emptyStore = () => ({ appointments: [], inquiries: [], blocks: [] });

let cache = null;

export function readStore() {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    const parsed = JSON.parse(raw);
    cache = {
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
    };
  } catch {
    cache = emptyStore();
  }
  return cache;
}

export function writeStore(store) {
  cache = store;
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${storePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, storePath);
}

export function appointmentKey(appointment) {
  return `${appointment.lawyerId}|${appointment.date}|${appointment.time}`;
}
