import { statusChoices, statusOptions } from './status-options.mjs';

const priorityChoices = [['', 'All priorities'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']];

function readChoice(query, name, choices) {
  const values = query.getAll(name);
  if (values.length === 1 && choices.some(([value]) => value === values[0])) return values[0];
  return '';
}

export function readHandover(query) {
  return {
    status: readChoice(query, 'status', statusChoices),
    priority: readChoice(query, 'priority', priorityChoices),
  };
}

export function queueQuery(status, priority) {
  const query = new URLSearchParams();
  if (status) query.set('status', status);
  if (priority) query.set('priority', priority);
  return query;
}

export function installFilters(form, loadQueue) {
  const field = document.createElement('label');
  field.className = 'priority-field';
  field.textContent = 'Priority';
  const select = document.createElement('select');
  select.name = 'priority';
  for (const [value, label] of priorityChoices) {
    select.add(new Option(label, value));
  }
  field.append(select);
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'clear-filters';
  clear.textContent = 'Clear filters';
  form.append(statusOptions(), field, clear);
  const initial = readHandover(new URLSearchParams(location.search));
  form.elements.status.value = initial.status;
  select.value = initial.priority;

  function refresh() {
    const query = queueQuery(form.elements.status.value, select.value);
    const address = new URL(location.href);
    for (const name of ['status', 'priority']) {
      if (query.has(name)) address.searchParams.set(name, query.get(name));
      else address.searchParams.delete(name);
    }
    if (address.href !== location.href) history.replaceState(history.state, '', address);
    clear.hidden = query.size === 0;
    loadQueue(query);
  }
  form.addEventListener('change', refresh);
  clear.addEventListener('click', () => {
    form.reset();
    form.querySelector('input:checked').focus();
    refresh();
  });
  refresh();
}
