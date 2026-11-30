import { maxAnswerLength, maxHistoryTurns, maxQuestionLength } from '../src/constants/chatLimits.mjs';

const publicOrigins = new Set(['https://ritikranja-n.github.io']);
const maxBodyBytes = 128 * 1024;
const rateWindow = 60_000;
const maxPerMinute = 12;
const maxTrackedClients = 5000;

function cleanText(value, limit) {
  return typeof value === 'string' && value.length <= limit ? value.trim() : '';
}

async function readJson(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function createChatHandler({
  systemInstruction,
  getConfig = () => ({ apiKey: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL }),
  fetchReply = fetch,
}) {
  const clients = new Map();

  function isRateLimited(client, now) {
    let interval = clients.get(client);
    if (!interval || interval.until <= now) {
      if (clients.size >= maxTrackedClients) {
        for (const [id, value] of clients) {
          if (value.until <= now) clients.delete(id);
        }
        if (clients.size >= maxTrackedClients) return true;
      }
      interval = { until: now + rateWindow, count: 0 };
      clients.set(client, interval);
    }
    if (interval.count >= maxPerMinute) return true;
    interval.count++;
    return false;
  }

  return async function handleChat(request) {
    const origin = request.headers.get('origin');
    const sameOrigin = new URL(request.url).origin;
    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' });
    const json = (status, body) => Response.json(body, { status, headers });

    if (origin && origin !== sameOrigin && !publicOrigins.has(origin)) {
      return json(403, { error: 'Origin denied' });
    }
    if (origin) headers.set('Access-Control-Allow-Origin', origin);

    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'Content-Type');
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      headers.set('Allow', 'POST, OPTIONS');
      return json(405, { error: 'Method not allowed' });
    }
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
      return json(415, { error: 'Expected JSON' });
    }

    const body = await readJson(request);
    const question = cleanText(body?.question, maxQuestionLength);
    if (!question || !Array.isArray(body.history) || body.history.length > maxHistoryTurns) {
      return json(400, { error: 'Invalid question or conversation history' });
    }

    const contents = [];
    for (const turn of body.history) {
      const previousQuestion = cleanText(turn?.question, maxQuestionLength);
      const previousAnswer = cleanText(turn?.answer, maxAnswerLength);
      if (!previousQuestion || !previousAnswer) {
        return json(400, { error: 'Invalid conversation turn' });
      }
      contents.push(
        { role: 'user', parts: [{ text: previousQuestion }] },
        { role: 'model', parts: [{ text: previousAnswer }] },
      );
    }
    contents.push({ role: 'user', parts: [{ text: question }] });

    const { apiKey, model = 'gemini-3.5-flash-lite' } = getConfig();
    if (!apiKey?.trim() || apiKey === 'your_gemini_api_key_here') {
      return json(503, { error: 'Chat is unavailable' });
    }
    // Vercel supplies this header. Local requests share one rate bucket.
    const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'local';
    if (isRateLimited(ip, Date.now())) {
      headers.set('Retry-After', '60');
      return json(429, { error: 'Too many requests' });
    }

    try {
      const response = await fetchReply(
        'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { maxOutputTokens: 1024 },
          }),
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
        },
      );
      if (!response.ok) return json(502, { error: 'Chat provider unavailable' });
      const data = await response.json();
      const answer = data.candidates?.[0]?.content?.parts
        ?.filter((part) => !part.thought && typeof part.text === 'string')
        .map((part) => part.text).join('').trim().slice(0, maxAnswerLength);
      return answer ? json(200, { answer }) : json(502, { error: 'No answer available' });
    } catch {
      return json(502, { error: 'Chat provider unavailable' });
    }
  };
}
