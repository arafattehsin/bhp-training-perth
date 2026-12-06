export const paths = ['fixed', 'router', 'decision'] as const
export type Path = typeof paths[number]
export function modelLabels(routerDeployment = 'auto'): Record<Path, string> {
  return {
    fixed: 'GPT-5 mini',
    router: routerDeployment === 'auto' ? 'Model Router Auto' : `Model Router (${routerDeployment})`,
    decision: 'Microsoft-Decision-1.1',
  }
}
export type Email = { id: string; supplier: string; subject: string; body: string; workedStatus: string; workedReason: string }
export type Exercise = {
  routerDeployment?: string | null
  live: boolean; question: string; instruction: string; addition: string; statuses: string[]; emails: Email[]
}
export type Answer = {
  routerDeployment?: string | null
  path: Path; model: string; status: string; quote: string | null; quoteInEmail: boolean | null
  elapsedMs: number; inputTokens: number | null; outputTokens: number | null; responseId: string | null
}
export type RecordedRun = { emailId: string; emailBody: string; instruction: string; result: Answer }
export type Recordings = { recordedAt?: string; source?: string; runs: RecordedRun[] }
export type Entry = {
  id: string; emailId: string; instruction: string; result: Answer; source: string; judgment: string
}
export type Prediction = { status: string; words: string }
export type Workbook = {
  selected: string; instruction: string; predictions: Record<string, Prediction>; answers: Entry[]
  draft: string; savedChoice: string
}
const storageKey = 'foundry.friday-delivery.v1'
export function openWorkbook(exercise: Exercise): Workbook {
  const fresh: Workbook = { selected: 'coast', instruction: exercise.instruction, predictions: {}, answers: [], draft: '', savedChoice: '' }
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null') as Workbook | null
    if (saved && exercise.emails.some(email => email.id === saved.selected) && Array.isArray(saved.answers)
      && saved.predictions && typeof saved.instruction === 'string') return { ...fresh, ...saved }
  } catch { /* A new workbook also works when the browser blocks storage. */ }
  return fresh
}
export function saveWorkbook(work: Workbook) {
  try { sessionStorage.setItem(storageKey, JSON.stringify(work)); return true } catch { return false }
}
export async function readJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...init })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.error || `The server returned HTTP ${response.status}.`)
  }
  return response.json() as Promise<T>
}
export const normalise = (value: string) => value.trim().replace(/\s+/g, ' ')
export function findRecording(recordings: Recordings, email: Email, path: Path, instruction: string, routerDeployment: string) {
  return recordings.runs.find(item => item.emailId === email.id && item.emailBody === email.body && item.result.path === path
    && (path !== 'router' || (item.result.routerDeployment ?? 'auto') === routerDeployment)
    && (path === 'decision' || normalise(item.instruction) === normalise(instruction)))
}
export function downloadNotes(exercise: Exercise, work: Workbook) {
  const lines = ['# Friday delivery', '', '## My model choice', work.savedChoice, '']
  for (const email of exercise.emails) {
    const prediction = work.predictions[email.id]
    lines.push('## ' + email.supplier, email.body, '', 'My prediction: ' + (prediction?.status || '—'),
      'My supporting words: ' + (prediction?.words || '—'), '')
    for (const run of work.answers.filter(a => a.emailId === email.id)) {
      const a = run.result
      lines.push('### ' + modelLabels(a.routerDeployment ?? 'auto')[a.path] + ' · ' + run.source, 'Model returned: ' + a.model,
        'Status: ' + a.status, 'Elapsed: ' + a.elapsedMs + ' ms',
        'Tokens (input / output): ' + (a.inputTokens ?? 'unreported') + ' / ' + (a.outputTokens ?? 'unreported'))
      if (a.quote !== null) lines.push('Instruction: ' + run.instruction, 'Quote: ' + a.quote,
        'Exact match: ' + (a.quoteInEmail ? 'yes' : 'no'), 'Does it support the status? ' + (run.judgment || 'unanswered'))
      lines.push('')
    }
  }
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'friday-delivery-notes.md'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
