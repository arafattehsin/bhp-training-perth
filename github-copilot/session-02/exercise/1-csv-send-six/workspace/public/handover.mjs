import { formatBrief } from './brief.mjs';

const columns = ['id', 'summary', 'status', 'priority', 'handoverNote'];

export function formatCsv(rows) {
  return [columns.join(','), ...rows.map(job => columns.map(key => job[key]).join(','))].join('\r\n');
}

function downloadCsv(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'shift-handover.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function displayHandover(rows) {
  const button = document.querySelector('#export');
  document.querySelector('#brief-panel').hidden = rows === null;
  document.querySelector('#brief').textContent = rows === null ? '' : formatBrief(rows);
  button.disabled = rows === null;
  button.onclick = async () => {
    const response = await fetch('/maintenance-requests');
    if (response.ok) downloadCsv(formatCsv(await response.json()));
  };
}
