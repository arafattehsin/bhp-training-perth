import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './styles.css'
import {
  downloadNotes, findRecording, modelLabels, normalise, openWorkbook, paths, readJson, saveWorkbook,
  type Answer, type Email, type Entry, type Exercise, type Path, type Recordings, type Workbook,
} from './exercise'

type Attempt = { pending: boolean; message: string; instruction: string }
const emptyPrediction = { status: '', words: '' }

function AnswerView({ entry, title, onJudge }: { entry: Entry; title: string; onJudge: (value: string) => void }) {
  const answer = entry.result
  return <article className="answer">
    <small>{title} · {entry.source}</small>
    <h4>{answer.status}</h4>
    <dl>{answer.path === 'router' && <><dt>Router requested</dt><dd>{answer.routerDeployment ?? 'auto'}</dd></>}
      <dt>Model returned</dt><dd>{answer.model}</dd><dt>Elapsed</dt><dd>{answer.elapsedMs.toLocaleString()} ms</dd>
      <dt>Tokens in / out</dt><dd>{answer.inputTokens ?? 'unreported'} / {answer.outputTokens ?? 'unreported'}</dd></dl>
    {answer.quote !== null && <>
      <blockquote>{answer.quote}</blockquote>
      <strong className={answer.quoteInEmail ? 'matched' : 'warning'}>
        {answer.quoteInEmail ? 'Exact quote found in the email' : 'Quote differs from the email'}
      </strong>
      <label>Does the quote support this status?
        <select value={entry.judgment} onChange={event => onJudge(event.target.value)}>
          <option value="">Choose your judgment</option><option>Yes</option><option>No</option><option>Unsure</option>
        </select>
      </label>
      <details><summary>Instruction used</summary><p>{entry.instruction}</p></details>
    </>}
  </article>
}

function Desk({ exercise, recordings, recordingWarning }: {
  exercise: Exercise; recordings: Recordings; recordingWarning: string
}) {
  const [work, setWork] = useState(() => openWorkbook(exercise))
  const routerDeployment = exercise.live ? (exercise.routerDeployment ?? 'auto')
    : (recordings.runs.find(item => item.result.path === 'router')?.result.routerDeployment ?? 'auto')
  const models = modelLabels(routerDeployment)
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({})
  const pending = useRef(new Set<string>())
  const [storageOk, setStorageOk] = useState(true)
  useEffect(() => { setStorageOk(saveWorkbook(work)) }, [work])
  const email = exercise.emails.find(item => item.id === work.selected)!
  const prediction = { ...emptyPrediction, ...work.predictions[email.id] }
  const predicted = Boolean(prediction.status && prediction.words.trim())
  const results = work.answers.filter(entry => entry.emailId === email.id)
  const key = (path: Path) => email.id + '/' + path
  const busy = paths.some(path => attempts[key(path)]?.pending)
  const canChat = Boolean(work.instruction.trim())
  const isCoast = email.id === 'coast'
  const fixed = results.filter(r => r.result.path === 'fixed')
  const latestFixed = fixed.at(-1)
  const compared = paths.every(path => results.some(entry => entry.result.path === path))
  const attempted = paths.some(path => attempts[key(path)])
  function patch(changes: Partial<Workbook>) { setWork(w => ({ ...w, ...changes })) }
  function predict(change: Partial<typeof prediction>) {
    setWork(w => ({
      ...w,
      predictions: {
        ...w.predictions,
        [email.id]: { ...emptyPrediction, ...w.predictions[email.id], ...change },
      },
    }))
  }
  function updateAttempt(id: string, value: Attempt) { setAttempts(previous => ({ ...previous, [id]: value })) }
  function keepAnswer(item: Email, instruction: string, result: Answer, source: string) {
    const entry: Entry = { id: crypto.randomUUID(), emailId: item.id, instruction, result, source, judgment: '' }
    setWork(w => ({ ...w, answers: [...w.answers, entry] }))
  }
  function replay(path: Path, instruction: string) {
    const item = findRecording(recordings, email, path, instruction, routerDeployment)
    if (!item) {
      updateAttempt(key(path), { pending: false, instruction, message: 'No rehearsal has been captured for this email and instruction. Open the worked example below.' })
      return
    }
    const source = ['Recorded rehearsal', recordings.source, recordings.recordedAt].filter(Boolean).join(' · ')
    keepAnswer(email, item.instruction, item.result, source)
    updateAttempt(key(path), { pending: false, message: '', instruction })
  }
  async function ask(path: Path, instruction = work.instruction) {
    const id = key(path)
    if (!predicted || pending.current.has(id)) return
    if (!exercise.live) { replay(path, instruction); return }
    pending.current.add(id)
    updateAttempt(id, { pending: true, message: '', instruction })
    try {
      const result = await readJson<Answer>(`/api/review/${email.id}/${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instruction }),
      })
      keepAnswer(email, instruction, result, 'Live')
      updateAttempt(id, { pending: false, message: '', instruction })
    } catch (err) {
      updateAttempt(id, { pending: false, instruction, message: err instanceof Error ? err.message : 'The request failed.' })
    } finally { pending.current.delete(id) }
  }
  const guide = !predicted ? 'Read the email, predict its status and copy the words that convinced you.'
    : !isCoast ? 'Click Compare all three. Compare each answer with your prediction.'
    : !fixed.length ? 'Click Ask GPT-5 mini. Check the words it quotes against the email.'
    : fixed.length === 1 ? 'Add the suggested sentence to the instruction, then click Ask GPT-5 mini again. Your first answer stays on screen.'
    : !results.some(r => r.result.path === 'router') ? `Keep the revised instruction. Ask ${models.router} and read which model answered.`
    : !compared ? 'Ask Microsoft-Decision-1.1. See which of the three statuses it selects.'
    : 'Select Northline Packaging and Redgum Supply in turn. Predict each status, then compare all three models.'
  return <>
    <header><div className="bar"><b>West Stores</b><span>Foundry · Session 2 <i/> 35 minutes</span></div></header>
    <main><h1>Will the boxes arrive on Friday?</h1>
      <p className="intro">Read three supplier emails and decide what to tell the unloading crew.</p>
      {!exercise.live && <p className="notice"><b>Practice mode.</b> Model buttons open matching rehearsal recordings when available. Each email also has a worked example.</p>}
      {recordingWarning && <p className="notice">{recordingWarning}</p>}
      {!storageOk && <p className="notice">This browser cannot save work across refreshes. Download your notes before leaving.</p>}
      <div className="inbox">
        <nav className="panel" aria-label="Supplier inbox"><h2>Supplier inbox</h2>{exercise.emails.map(item =>
          <button key={item.id} className="mail" aria-current={item.id === email.id ? 'true' : undefined}
            onClick={() => patch({ selected: item.id })}><span><b>{item.supplier}</b><small>{item.subject}</small></span><span aria-hidden="true">›</span></button>)}</nav>
        <section className="panel mailbody"><h2>{email.supplier}</h2><p className="subject">{email.subject}</p>
          <blockquote className="email">{email.body}</blockquote>
          <p><b>{exercise.question}</b></p>
          <div className="prediction"><label>Your prediction<select value={prediction.status} onChange={e => predict({ status: e.target.value })}>
            <option value="">Select a status</option>{exercise.statuses.map(s => <option key={s}>{s}</option>)}</select></label>
            <label>Supporting words from the email<input value={prediction.words} maxLength={350} onChange={e => predict({ words: e.target.value })}/></label></div>
        </section>
      </div>
      <section className="panel compare"><h2>Model comparison</h2><p aria-live="polite" className="guide">{guide}</p>
        <label>Instruction for GPT-5 mini and Model Router<textarea rows={2} maxLength={2000} value={work.instruction}
          onChange={e => patch({ instruction: e.target.value })}/></label>
        {isCoast && (fixed.length > 0 || (predicted && attempted)) && <div className="tip"><b>Suggested addition</b> {exercise.addition}
          {!work.instruction.includes(exercise.addition) && <button className="textbtn" onClick={() =>
            patch({ instruction: (work.instruction.trim() + ' ' + exercise.addition).trim() })}>Add this sentence</button>}</div>}
        {latestFixed && normalise(latestFixed.instruction) !== normalise(work.instruction) &&
          <p className="hint">The instruction has changed since your last fixed-model answer. Run GPT-5 mini again to compare the two.</p>}
        <div className="actions">
          {paths.map(path => <button key={path} disabled={!predicted || attempts[key(path)]?.pending || (path !== 'decision' && !canChat)}
            onClick={() => void ask(path)}>{attempts[key(path)]?.pending ? 'Waiting for ' : 'Ask '}{models[path]}</button>)}
          <button className="outline" disabled={!predicted || !canChat || busy} onClick={() => paths.forEach(path => void ask(path))}>Compare all three</button>
        </div>
        <details className="roles"><summary>What does each option do?</summary><ul>
          <li><b>GPT-5 mini</b> always uses your fixed chat deployment. It returns a status and a quote.</li>
          <li><b>{models.router}</b> sends the same request and lets Foundry choose the model. The returned model name tells you who answered.</li>
          <li><b>Decision</b> answers the delivery question by choosing one of the three statuses. The editable chat instruction applies to the first two options.</li></ul></details>
        {(results.length > 0 || attempted) && <div className="results">{paths.map(path => {
          const history = results.filter(r => r.result.path === path)
          const attempt = attempts[key(path)]
          return <section key={path} className="column" aria-label={models[path] + ' results'}><h3>{models[path]}</h3>
            {path === 'decision' && <div className="decision"><b>{exercise.question}</b><p>{exercise.statuses.join(' · ')}</p></div>}
            {history.map((entry, index) => <AnswerView key={entry.id} entry={entry}
              title={path === 'fixed' && index === 0 ? 'First fixed answer' : `Answer ${index + 1}`}
              onJudge={judgment => setWork(w => ({ ...w, answers: w.answers.map(a => a.id === entry.id ? { ...a, judgment } : a) }))}/>)}
            {attempt?.pending && <p role="status">Waiting for a response…</p>}
            {attempt?.message && <div role="alert" className="notice">{attempt.message}
              {exercise.live && <div><button className="textbtn" onClick={() => void ask(path, attempt.instruction)}>Retry {models[path]}</button>
                {findRecording(recordings, email, path, attempt.instruction, routerDeployment) &&
                  <button className="textbtn" onClick={() => replay(path, attempt.instruction)}>Use recorded answer</button>}</div>}</div>}
            {!history.length && !attempt && <p className="hint">Awaiting your first run.</p>}
          </section>
        })}</div>}
        {predicted && <details className="worked" key={email.id}><summary>Check the worked example</summary>
          <p><b>{email.workedStatus}.</b> {email.workedReason}</p><small>Written for practice. Model results appear separately above.</small></details>}
      </section>
      <section className="panel choice"><h2>Your model choice</h2>
        <p>Which option would you use if the delivery board only needs a status? Would your choice change if the planner also needs supporting words to share with the crew?</p>
        <label>Use one result you observed to explain your choice in one sentence.
          <textarea rows={2} maxLength={2000} value={work.draft} onChange={e => patch({ draft: e.target.value })}/></label>
        <div className="finish"><button disabled={!work.draft.trim() || work.savedChoice === work.draft.trim()} onClick={() => patch({ savedChoice: work.draft.trim() })}>Save my choice</button>
          {work.savedChoice && <button className="outline" disabled={work.savedChoice !== work.draft.trim()} onClick={() => downloadNotes(exercise, work)}>Download my notes</button>}
          {work.savedChoice && <span role="status">{work.savedChoice === work.draft.trim() ? (storageOk ? 'Choice saved in this tab.' : 'Choice saved for this visit.') : 'Save your edited choice.'}</span>}</div>
      </section>
    </main>
  </>
}

async function start() {
  const root = createRoot(document.getElementById('root')!)
  try {
    const [exercise, recordings] = await Promise.all([
      readJson<Exercise>('/api/exercise'), readJson<Recordings>('/api/recordings').catch(() => null),
    ])
    root.render(<Desk exercise={exercise} recordings={recordings ?? { runs: [] }}
      recordingWarning={recordings ? '' : 'Rehearsal recordings could not be loaded. The worked examples are available.'}/>)
  } catch {
    root.render(<main><h1>Friday delivery</h1><p>The local exercise server is unavailable. Ask your trainer to start the station, then reload this page.</p>
      <button onClick={() => window.location.reload()}>Reload exercise</button></main>)
  }
}
void start()
