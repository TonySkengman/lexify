import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { maxRequestBytes, rewriteFeedback, type FeedbackEnv } from './server/rewrite-feedback';

function localFeedback(env: FeedbackEnv): Plugin {
  const install = ({ middlewares }: { middlewares: Connect.Server }) => {
    middlewares.use('/api/rewrite-feedback', async (request, response) => {
      try {
        const incoming = request as Connect.IncomingMessage & AsyncIterable<Uint8Array> & {
          method?: string;
          headers: Record<string, string | string[] | undefined>;
        };
        const bytes = new Uint8Array(maxRequestBytes);
        let length = 0;
        if (incoming.method === 'POST') {
          for await (const chunk of incoming) {
            if (length + chunk.byteLength > maxRequestBytes) {
              response.statusCode = 413;
              response.end();
              return;
            }
            bytes.set(chunk, length);
            length += chunk.byteLength;
          }
        }
        const headers = new Headers();
        for (const [name, value] of Object.entries(incoming.headers)) {
          if (typeof value === 'string') headers.set(name, value);
        }
        const origin = `http://${headers.get('host') ?? 'localhost'}`;
        const result = await rewriteFeedback(new Request(`${origin}/api/rewrite-feedback`, {
          method: incoming.method,
          headers,
          body: incoming.method === 'POST' ? bytes.subarray(0, length) : undefined,
        }), env);
        response.statusCode = result.status;
        result.headers.forEach((value, name) => response.setHeader(name, value));
        response.end(await result.text());
      } catch {
        response.statusCode = 400;
        response.end();
      }
    });
  };
  return { name: 'lexify-rewrite-feedback', configureServer: install, configurePreviewServer: install };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localFeedback(loadEnv(mode, '.', 'OPENAI_'))],
}));
