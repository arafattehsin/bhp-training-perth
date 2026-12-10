// Compare a downloaded handover CSV with the IDs the receiver saw, in screen order.
// Usage: node check-export.mjs <saved-file.csv> <MR-101,MR-102 | none>
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

const columns = ['id', 'summary', 'status', 'priority', 'handoverNote'];
const [path, expectedText] = process.argv.slice(2);

if (!path || !expectedText) {
  console.log('Usage: node check-export.mjs <saved-file.csv> <MR-101,MR-102 | none>');
  process.exit(2);
}
if (!existsSync(path)) {
  console.log(`MISSING ${path} | file not found; mark this check pending`);
  process.exit(2);
}

const expected = expectedText === 'none' ? [] : expectedText.split(',').map(id => id.trim());
const fixture = JSON.parse(readFileSync(new URL('../../../../requests.json', import.meta.url), 'utf8'));
const jobs = new Map(fixture.map(job => [job.id, job]));

function parseCsv(text) {
  const records = [];
  let record = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === '') quoted = true;
    else if (char === ',') { record.push(field); field = ''; }
    else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
    } else field += char;
  }
  if (quoted) throw new Error('A quoted field is never closed.');
  if (field !== '' || record.length > 0) {
    record.push(field);
    records.push(record);
  }
  // A blank line is not a job, matching common CSV readers.
  return records.filter(fields => !(fields.length === 1 && fields[0] === ''));
}

function check() {
  const records = parseCsv(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  if (records.length === 0) return 'The download is empty. Expected a five-column header.';
  const [header, ...rows] = records;
  if (header.length !== columns.length || header.join(',') !== columns.join(',')) return 'Unexpected CSV header. Check the five columns and their order.';
  for (const [index, fields] of rows.entries()) {
    const id = fields[0];
    if (index >= expected.length || id !== expected[index]) {
      return `Unexpected job ${id} at data row ${index + 1}. Expected ordered IDs: ${expectedText}`;
    }
    if (fields.length !== columns.length) return `${id} has ${fields.length} fields; expected five.`;
    const job = jobs.get(id);
    if (!job) return `Unknown job ${id} in the receiver's evidence.`;
    const altered = columns.find((name, column) => fields[column] !== job[name]);
    if (altered) return `${id} has an altered ${altered} field.`;
  }
  if (rows.length !== expected.length) return `Received ${rows.length} jobs. Expected ordered IDs: ${expectedText}`;
  return null;
}

let problem;
try {
  problem = check();
} catch (error) {
  problem = error.message;
}
const name = basename(path);
if (problem) {
  console.log(`FAIL ${name} | ${problem}`);
  process.exitCode = 1;
} else {
  console.log(`PASS ${name} | ${expected.length} data rows | ordered IDs: ${expectedText} | header and fields verified`);
}
