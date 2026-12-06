const byId = id => document.getElementById(id);
const messages = {
  idle: 'Run the workflow to read both team notes.',
  pending: 'Waiting for Copilot to start the workflow.',
  running: 'Workflow running. The two agents read their notes at the same time.',
  paused: 'Workflow paused. Open the notes and check both findings.',
  completed: 'Workflow complete.',
  cancelled: 'This run was cancelled.',
  halted: 'The run stopped before finishing.',
  error: 'The workflow could not finish.',
};
let state;
let pending = false;
let fetching = false;
let revision = 0;

function draw(next) {
  if (!state || state.runId !== next.runId) byId('choices').replaceChildren();
  state = next;
  byId('month').textContent = next.month;
  for (const [index, team] of next.teams.entries()) {
    let card = byId('teams').children[index];
    if (!card) {
      card = byId('team-card').content.firstElementChild.cloneNode(true);
      byId('teams').append(card);
    }
    card.querySelector('h2').textContent = team.name;
    card.querySelector('.amount').textContent = team.amount;
    card.querySelector('.direction').textContent = team.direction;
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-label', 'View ' + team.name + ' team note');
    card.querySelector('blockquote').textContent = team.note;
    card.querySelector('.finding').hidden = next.status === 'idle';
    card.querySelector('.finding p').textContent = team.finding || (['pending','running'].includes(next.status) ? 'Reading the team note…' : 'No finding yet.');
    if (!byId('choices').children[index]) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio'; radio.name = 'team'; radio.value = team.name;
      radio.checked = team.name === next.choice;
      label.append(radio, team.name);
      byId('choices').append(label);
    }
  }
  const ready = next.teams.every(team => team.finding);
  byId('status').textContent = messages[next.status];
  if (next.status === 'running' && next.choice) byId('status').textContent = 'Writing the manager update…';
  if (next.status === 'paused' && !ready) byId('status').textContent = 'The run was paused early. Resume it in Copilot’s Dynamic workflows panel to finish reading the notes.';
  byId('start').hidden = !['idle','completed','cancelled','halted','error'].includes(next.status);
  byId('start').textContent = next.status === 'idle' ? 'Run monthly update' : 'Run again';
  byId('start').disabled = pending;
  byId('review').hidden = next.status !== 'paused' || !ready;
  byId('resume').disabled = pending || !byId('review').elements.team?.value;
  byId('result').hidden = !next.report;
  byId('report').textContent = next.report?.update || '';
  if (next.error) showError(next.error);
}

function showError(message) {
  byId('problem').textContent = message;
  byId('problem').hidden = !message;
}
async function request(route, body) {
  const response = await fetch(route, body ? {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)} : {});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not reach the dashboard.');
  return data;
}
async function refresh() {
  if (pending || fetching) return;
  const started = revision;
  fetching = true;
  try {
    const next = await request('state');
    if (started === revision) { showError(''); draw(next); }
  } catch (error) { showError(error.message); }
  finally { fetching = false; }
}
async function act(route) {
  if (pending || !state) return;
  revision++;
  pending = true;
  showError('');
  byId('start').disabled = byId('resume').disabled = true;
  try {
    const next = await request(route, {runId:state.runId, team:byId('review').elements.team?.value});
    pending = false;
    draw(next);
  } catch (error) {
    pending = false;
    draw(state);
    showError(error.message);
  }
}
byId('start').onclick = () => act('start');
byId('review').onchange = () => { byId('resume').disabled = pending; };
byId('review').onsubmit = event => { event.preventDefault(); act('resume'); };
await refresh();
setInterval(() => { if (!state || ['pending','running','paused'].includes(state.status)) refresh(); }, 1100);
