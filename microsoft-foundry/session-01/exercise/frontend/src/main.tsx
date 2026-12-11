import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import './styles.css'

type Answer =
  | { status: 'pending' }
  | { status: 'answered'; text: string }
  | { status: 'failed'; error: string }

type Turn = { id: string; question: string; answer: Answer }

const reservationId = 'RS-1042'
const openingQuestion = 'Is my part ready to collect?'

function StoresPickup() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState('')
  const sending = useRef(false)
  const transcript = useRef<HTMLDivElement>(null)
  const composer = useRef<HTMLInputElement>(null)
  const pending = turns.some(turn => turn.answer.status === 'pending')

  useEffect(() => {
    const panel = transcript.current
    if (panel) panel.scrollTop = panel.scrollHeight
  }, [turns])

  async function send(question: string, retryId?: string) {
    const message = question.trim()
    if (sending.current || !message) return
    sending.current = true
    const id = retryId ?? crypto.randomUUID()
    function updateAnswer(answer: Answer) {
      setTurns(history => history.map(turn => turn.id === id ? { ...turn, answer } : turn))
    }

    if (retryId) {
      updateAnswer({ status: 'pending' })
    } else {
      setTurns(history => [...history, { id, question: message, answer: { status: 'pending' } }])
      setDraft('')
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationId, message }),
        signal: AbortSignal.timeout(60000),
      })
      const data = response.headers.get('content-type')?.includes('application/json')
        ? await response.json() : null
      if (!response.ok || typeof data?.reply !== 'string' || !data.reply.trim()) {
        updateAnswer({ status: 'failed', error: data?.error ?? 'The stores assistant is unavailable. Please retry.' })
      } else {
        updateAnswer({ status: 'answered', text: data.reply })
      }
    } catch {
      updateAnswer({ status: 'failed', error: 'Could not reach the stores assistant. Please retry.' })
    } finally {
      sending.current = false
      composer.current?.focus({ preventScroll: true })
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send(draft)
  }

  return <>
    <header className="masthead"><div className="frame wordmark">West Stores</div></header>
    <main className="frame">
      <h1>Stores pickup</h1>
      <div className="workspace">
        <section className="reservation" aria-labelledby="reservation-title">
          <h2 id="reservation-title">Reservation</h2>
          <p className="reference">{reservationId}</p>
          <dl>
            <dt>Reserved part</dt><dd>Replacement pump seal</dd>
            <dt>Quantity</dt><dd>1 each</dd>
          </dl>
        </section>
        <section className="enquiry" aria-labelledby="enquiry-title">
          <h2 id="enquiry-title">Collection enquiry</h2>
          <button className="starter" type="button" disabled={pending}
            onClick={() => void send(openingQuestion)}>{openingQuestion}</button>
          <div ref={transcript} className="transcript" role="log" aria-label="Reservation conversation" aria-live="polite">
            {turns.map(turn => <div className="turn" key={turn.id}>
              <div className="question"><span>You</span><p>{turn.question}</p></div>
              <div className="answer"><span>West Stores</span>
                {turn.answer.status === 'pending' && <p>Checking the stores note…</p>}
                {turn.answer.status === 'answered' && <p>{turn.answer.text}</p>}
                {turn.answer.status === 'failed' && <>
                  <p>{turn.answer.error}</p>
                  <button className="retry" disabled={pending} onClick={() => void send(turn.question, turn.id)}>Retry</button>
                </>}
              </div>
            </div>)}
          </div>
          <form onSubmit={submit}>
            <input ref={composer} value={draft} onChange={event => setDraft(event.target.value)}
              aria-label="Ask about this reservation" placeholder="Ask about this reservation"
              maxLength={1000} autoComplete="off" required />
            <button className="send" type="submit" disabled={pending}>Send</button>
          </form>
        </section>
      </div>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<StoresPickup />)
