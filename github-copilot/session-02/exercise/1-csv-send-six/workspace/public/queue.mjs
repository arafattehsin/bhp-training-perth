import { displayHandover } from './handover.mjs';
import { installFilters } from './controls.mjs';

const rows = document.querySelector('#rows');
const count = document.querySelector('#count');
const message = document.querySelector('#message');
const statuses = { open: 'Open', 'in-progress': 'In progress', closed: 'Closed' };
const priorities = { low: 'Low', medium: 'Medium', high: 'High' };
let currentRequest;
let failedQuery;
let reconnectCount = 0;

function requestRow(request, expandedId) {
  const row = document.createElement('tr');
  row.insertCell().textContent = request.id;
  const details = document.createElement('details');
  details.name = 'handover';
  details.dataset.jobId = request.id;
  details.open = request.id === expandedId;
  const summary = document.createElement('summary');
  summary.textContent = request.summary;
  const note = document.createElement('p');
  note.textContent = request.handoverNote;
  details.append(summary, note);
  row.insertCell().append(details);
  const status = document.createElement('span');
  status.className = 'status ' + request.status;
  status.textContent = statuses[request.status];
  row.insertCell().append(status);
  const priority = document.createElement('span');
  priority.className = 'priority ' + request.priority;
  priority.textContent = priorities[request.priority];
  row.insertCell().append(priority);
  return row;
}

async function loadQueue(query) {
  displayHandover(null);
  const reconnectsAtStart = reconnectCount;
  failedQuery = undefined;
  currentRequest?.abort();
  const controller = new AbortController();
  currentRequest = controller;
  try {
    const response = await fetch('/maintenance-requests?' + query, { signal: controller.signal });
    if (!response.ok) throw new Error('Request failed');
    const items = await response.json();
    if (controller.signal.aborted) return;
    displayHandover(items);
    const expandedId = rows.querySelector('details[open]')?.dataset.jobId;
    rows.replaceChildren(...items.map(item => requestRow(item, expandedId)));
    count.textContent = items.length + (items.length === 1 ? ' request' : ' requests');
    message.hidden = items.length > 0;
    message.textContent = 'No matching requests';
  } catch {
    if (controller.signal.aborted) return;
    // The browser may come online before the failed fetch settles.
    if (reconnectsAtStart !== reconnectCount) return loadQueue(query);
    failedQuery = query;
    rows.replaceChildren();
    count.textContent = 'Queue unavailable';
    message.hidden = false;
    message.textContent = 'Could not load the queue. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => loadQueue(query));
    message.append(retry);
  }
}

window.addEventListener('online', () => {
  reconnectCount++;
  if (failedQuery) loadQueue(failedQuery);
});

installFilters(document.querySelector('#filters'), loadQueue);
