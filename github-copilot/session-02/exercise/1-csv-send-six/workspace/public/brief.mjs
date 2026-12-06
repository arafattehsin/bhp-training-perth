export function formatBrief(rows) {
  if (!rows.length) return 'No jobs in this view.';
  return rows.map(job => `${job.id} | ${job.summary}\n${job.handoverNote}`).join('\n\n');
}
