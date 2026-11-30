import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Bot, MessageSquare, Send, User, X } from 'lucide-react';
import { maxHistoryTurns, maxQuestionLength } from '../constants/chatLimits.mjs';

type Turn = { question: string; answer: string };

const endpoint = import.meta.env.VITE_CHAT_API_URL || '/api/chat';
const greeting = "Hi, I'm Ritik's portfolio assistant. Ask me about his skills, experience, or projects.";

function Message({ from, children }: { from: 'Ritik AI' | 'You'; children: ReactNode }) {
  const isUser = from === 'You';
  const Icon = isUser ? User : Bot;

  return (
    <li className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-teal-200">
        <Icon aria-hidden="true" className="h-4 w-4" />
      </span>
      <div className="min-w-0 whitespace-pre-wrap rounded-2xl bg-white/10 p-3 text-sm leading-relaxed text-gray-100 [overflow-wrap:anywhere]">
        <span className="sr-only">{from}: </span>
        {children}
      </div>
    </li>
  );
}

export default function Chatbot() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const pendingRequest = useRef(false);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [pendingQuestion, setPendingQuestion] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && messages.current) messages.current.scrollTop = messages.current.scrollHeight;
  }, [open, turns, pendingQuestion, error]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || pendingRequest.current) return;

    pendingRequest.current = true;
    setInput('');
    setError('');
    setPendingQuestion(question);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history: turns.slice(-maxHistoryTurns) }),
        signal: AbortSignal.timeout(25_000),
      });
      if (response.status === 429) {
        setError('Too many questions in a short time. Please try again in a minute.');
        setInput((draft) => draft || question);
        return;
      }
      if (!response.ok) throw new Error('Chat service unavailable');

      const { answer } = await response.json() as { answer?: string };
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('Missing answer');
      setTurns((history) => [...history, { question, answer }]);
    } catch {
      setError(navigator.onLine
        ? 'The assistant could not respond. Please try again.'
        : 'No internet connection. Please check your network.');
      setInput((draft) => draft || question);
    } finally {
      pendingRequest.current = false;
      setPendingQuestion('');
    }
  }

  return (
    <>
      <button ref={opener} type="button" aria-label="Open portfolio assistant" aria-controls="portfolio-assistant"
        aria-expanded={open} onClick={() => { dialog.current?.showModal(); setOpen(true); }}
        className="fixed bottom-4 left-4 z-30 rounded-full bg-secondary p-4 text-dark shadow-lg transition-colors hover:bg-teal-300 sm:bottom-6 sm:left-6"
      ><MessageSquare aria-hidden="true" className="h-6 w-6" /></button>
      <dialog ref={dialog} id="portfolio-assistant" aria-labelledby="assistant-title"
        onClose={() => {
          setOpen(false);
          if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true });
        }}
        className="assistant-dialog fixed inset-auto bottom-3 left-3 m-0 h-[min(31.25rem,calc(100dvh-1.5rem))] max-h-none w-[min(24rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-2xl border border-white/15 bg-dark text-white shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-white/5 px-4 py-2 sm:px-6">
            <div className="flex items-center gap-3">
              <Bot aria-hidden="true" className="h-5 w-5 shrink-0 text-teal-200" />
              <h2 id="assistant-title" className="text-base font-bold">Ritik AI</h2>
            </div>
            <button type="button" aria-label="Close portfolio assistant" onClick={() => dialog.current?.close()}
              className="rounded-md p-2 text-gray-200 hover:text-white"
            ><X aria-hidden="true" className="h-5 w-5" /></button>
          </div>
          <div ref={messages} tabIndex={0} role="log" aria-label="Chat messages" aria-relevant="additions" className="flex-1 overflow-y-auto overscroll-contain p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-300 sm:p-6">
            <ol className="space-y-4">
              <Message from="Ritik AI">{greeting}</Message>
              {turns.map((turn, index) => (
                <Fragment key={index}>
                  <Message from="You">{turn.question}</Message>
                  <Message from="Ritik AI">{turn.answer}</Message>
                </Fragment>
              ))}
              {pendingQuestion && <Message from="You">{pendingQuestion}</Message>}
            </ol>
          </div>
          <form onSubmit={handleSubmit} className="shrink-0 space-y-2 border-t border-white/10 bg-white/5 p-3">
            <div role="status" className="text-sm text-gray-200">
              {pendingQuestion ? 'Ritik AI is replying…' : error}
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="assistant-question" className="sr-only">Your question for Ritik AI</label>
              <input id="assistant-question" value={input} maxLength={maxQuestionLength}
                onChange={(event) => setInput(event.target.value)} placeholder="Ask me about Ritik..."
                className="min-w-0 flex-1 rounded-xl border border-gray-500 bg-dark px-3 py-2.5 text-sm text-white placeholder:text-gray-400"
              />
              <button type="submit" aria-label="Send message" disabled={!input.trim() || !!pendingQuestion}
                className="rounded-xl bg-secondary p-2.5 text-dark transition-colors hover:bg-teal-300 disabled:opacity-50"
              ><Send aria-hidden="true" className="h-5 w-5" /></button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
