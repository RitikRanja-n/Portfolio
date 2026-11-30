import { Readable } from 'node:stream';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import { createChatHandler } from './server/chat.mjs';
import { SYSTEM_INSTRUCTION } from './src/ui/chatbotPrompt.mjs';

function localChatApi(handleChat: (request: Request) => Promise<Response>): Plugin {
  const register = (server: Pick<ViteDevServer, 'middlewares'>) => {
    server.middlewares.use('/api/chat', async (req, res) => {
      try {
        const method = req.method || 'GET';
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (value && key !== 'x-vercel-forwarded-for') {
            headers.set(key, Array.isArray(value) ? value.join(', ') : value);
          }
        }
        const init: RequestInit & { duplex: 'half' } = { method, headers, duplex: 'half' };
        if (method === 'POST') init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
        const response = await handleChat(new Request('http://' + req.headers.host + '/api/chat', init));
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Chat is unavailable' }));
      }
    });
  };

  return {
    name: 'local-chat-api',
    configureServer: register,
    configurePreviewServer: register,
  };
}

export default defineConfig(({ mode }) => {
  const directory = process.cwd();
  const { GEMINI_API_KEY, GEMINI_MODEL } = loadEnv(mode, directory, 'GEMINI_');
  const { VITE_BASE_PATH } = loadEnv(mode, directory, 'VITE_BASE_PATH');
  const email = loadEnv(mode, directory, 'REACT_APP_EMAILJS_');
  const emailKeys = [
    'REACT_APP_EMAILJS_SERVICE_ID',
    'REACT_APP_EMAILJS_TEMPLATE_ID',
    'REACT_APP_EMAILJS_PUBLIC_KEY',
  ];

  return {
    base: VITE_BASE_PATH || '/',
    define: Object.fromEntries(emailKeys.map((key) => ['import.meta.env.' + key, JSON.stringify(email[key] || '')])),
    plugins: [
      react(),
      localChatApi(createChatHandler({
        systemInstruction: SYSTEM_INSTRUCTION,
        getConfig: () => ({ apiKey: GEMINI_API_KEY, model: GEMINI_MODEL || undefined }),
      })),
    ],
    server: { port: 3000 },
    build: { outDir: 'build', assetsDir: 'static' },
  };
});
