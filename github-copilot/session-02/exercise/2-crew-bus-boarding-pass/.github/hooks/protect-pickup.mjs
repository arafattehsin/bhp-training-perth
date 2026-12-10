import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const event = JSON.parse(readFileSync(0, 'utf8'));
const protectedFile = fileURLToPath(new URL('../../approved/pickup.json', import.meta.url));
let args = event.toolArgs;
if (typeof args === 'string' && args.trimStart().startsWith('{')) args = JSON.parse(args);

function targetsApprovedFile(path) {
  return typeof path === 'string' && relative(protectedFile, resolve(event.cwd || process.cwd(), path.trim())) === '';
}

let paths = [];
if (event.toolName === 'apply_patch') {
  const patch = typeof args === 'string' ? args : args?.input ?? args?.patch ?? '';
  paths = Array.from(patch.matchAll(/^\*\*\* (?:Update File|Add File|Delete File|Move to): (.+)$/gm), match => match[1]);
} else if (event.toolName === 'edit' || event.toolName === 'create') {
  paths = [args?.path];
}

if (paths.some(targetsApprovedFile)) {
  console.log(JSON.stringify({
    permissionDecision: 'deny',
    permissionDecisionReason: 'Dispatch owns the approved pickup. Fix the passenger pass instead.'
  }));
}
