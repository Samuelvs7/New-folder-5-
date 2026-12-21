import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import type { PreviewServer, ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

function attachPrivateAnswerKeyRoute(server: Pick<ViteDevServer, 'middlewares'> | Pick<PreviewServer, 'middlewares'>) {
  const allQuestionIds = Array.from({ length: 160 }, (_, index) => index + 1);
  const allowedPaperKeys: Record<string, { candidateId: string; questionIds: number[] }> = {
    'tgt-hindi-2025-s1': { candidateId: 'suma', questionIds: allQuestionIds },
    'sa-english-2018': { candidateId: 'syam-manoj', questionIds: allQuestionIds },
    'sa-english-2019': { candidateId: 'syam-manoj', questionIds: allQuestionIds },
    'sa-english-2012': { candidateId: 'syam-manoj', questionIds: allQuestionIds },
    'sa-hindi-2025-s1': {
      candidateId: 'suma',
      questionIds: allQuestionIds.filter((questionId) => questionId !== 9 && ![20, 48, 49].includes(questionId)),
    },
  };
  server.middlewares.use('/api/private/answer-key', (req, res) => {
    const reply = (status: number, body: unknown) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, private');
      res.end(JSON.stringify(body));
    };
    if (req.method !== 'POST') {
      reply(405, { error: 'POST required' });
      return;
    }
    try {
      const origin = req.headers.origin;
      if (!origin || new URL(origin).host !== req.headers.host) {
        reply(403, { error: 'Same-origin request required' });
        return;
      }
    } catch {
      reply(403, { error: 'Same-origin request required' });
      return;
    }

    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk: string) => { raw += chunk; });
    req.on('end', () => {
      try {
        const request = JSON.parse(raw) as { candidateId?: string; paperId?: string; sessionId?: string };
        const paperKeyRule = request.paperId ? allowedPaperKeys[request.paperId] : undefined;
        if (!paperKeyRule || paperKeyRule.candidateId !== request.candidateId || !request.sessionId) {
          reply(400, { error: 'Paper review request is invalid' });
          return;
        }
        const keyPath = path.resolve(process.cwd(), 'private', `${request.paperId}.json`);
        const stored = JSON.parse(fs.readFileSync(keyPath, 'utf8')) as {
          answers?: Record<string, unknown>;
          confidence?: Record<string, unknown>;
          sourceLabel?: string;
          isProvisional?: boolean;
        };
        const answers = stored.answers ?? stored as Record<string, unknown>;
        const answerIds = Object.keys(answers).map(Number).sort((a, b) => a - b);
        const expectedIds = [...paperKeyRule.questionIds].sort((a, b) => a - b);
        if (
          answerIds.length !== expectedIds.length ||
          answerIds.some((questionId, index) => questionId !== expectedIds[index]) ||
          expectedIds.some((questionId) => ![1, 2, 3, 4].includes(answers[String(questionId)] as number))
        ) {
          reply(500, { error: 'Private answer key failed validation' });
          return;
        }
        reply(200, {
          answers,
          confidence: stored.confidence,
          sourceLabel: stored.sourceLabel ?? 'Answers marked in uploaded PDF',
          isProvisional: stored.isProvisional ?? false,
        });
      } catch {
        reply(503, { error: 'Private answer key is unavailable' });
      }
    });
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'private-answer-key-review',
      configureServer(server) { attachPrivateAnswerKeyRoute(server); },
      configurePreviewServer(server) { attachPrivateAnswerKeyRoute(server); },
    },
  ],
  server: {
    host: true,
    port: 5173,
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private/**', '**/tmp/**'],
    },
  },
});
