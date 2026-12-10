import { statusOptions } from './status-options.mjs';

export function queueQuery(status) {
  const query = new URLSearchParams();
  if (status) query.set('status', status);
  return query;
}

export function installFilters(form, loadQueue) {
  form.append(statusOptions());
  function refresh() {
    loadQueue(queueQuery(form.elements.status.value));
  }
  form.addEventListener('change', refresh);
  refresh();
}
