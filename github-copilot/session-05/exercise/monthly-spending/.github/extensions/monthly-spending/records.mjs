import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../../../', import.meta.url));
export const workflowName = 'monthly-spending-update';
export const readMonth = async () => JSON.parse(await readFile(path.join(root, 'november.json'), 'utf8'));

function directory(runId) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(runId)) throw new Error('Unknown run identifier.');
  return path.join(root, '.monthly-spending', runId);
}

export async function save(runId, key, value) {
  const folder = directory(runId);
  await mkdir(folder, {recursive: true});
  const file = path.join(folder, key + '.json');
  const temporary = file + '.' + randomUUID();
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  await rename(temporary, file);
}

export async function load(runId, key) {
  try {
    return JSON.parse(await readFile(path.join(directory(runId), key + '.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}
