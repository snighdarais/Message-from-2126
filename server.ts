import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, yearTarget: 2126 });
});

app.post('/api/gemini/ask-2126', async (req, res) => {
  try {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'Daily Life in 2126';
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!question || question.length > 400) {
      res.status(400).json({ error: 'Please provide a concise question (1-400 characters).' });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Focus area: ${topic}\nVisitor from 2026 asks: ${question}`,
      config: {
        systemInstruction:
          'You are the 2126 Cultural & Scientific Archive speaking to a visitor from the year 2026. ' +
          'Answer in 2 to 3 clear, vivid, grounded sentences describing how life, architecture, medicine, ecology, or space exploration operates in 2126. ' +
          'Be specific and believable, avoiding clichés or buzzword filler.',
      },
    });

    const answer = (response.text ?? '').trim();
    if (!answer) {
      res.status(502).json({ error: 'Empty response from 2126 archive model.' });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach 2126 archive service.';
    console.error('Gemini ask-2126 error:', message);
    res.status(500).json({ error: message });
  }
});

app.post('/api/gemini/decode-signal', async (req, res) => {
  try {
    const frequency = typeof req.body?.frequency === 'string' ? req.body.frequency.trim() : '1420.4 MHz';
    const sector = typeof req.body?.sector === 'string' ? req.body.sector.trim() : 'Deep Space Relay 04';

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate an intercepted transmission received in Earth orbit in 2126 on frequency ${frequency} from ${sector}.`,
      config: {
        systemInstruction:
          'Create a compelling, scientifically grounded speculative transmission intercepted in 2126. ' +
          'Keep the decoded message concise (10-22 words), thoughtful, and memorable.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decodedMessage: {
              type: Type.STRING,
              description: 'The clear English decoded message (10 to 22 words).',
            },
            originCoordinates: {
              type: Type.STRING,
              description: 'Astronomical coordinate string, e.g. RA 18h 36m · Dec +38° 47′',
            },
            scientificNote: {
              type: Type.STRING,
              description: 'One concise sentence analyzing signal modulation or origin.',
            },
          },
          required: ['decodedMessage', 'originCoordinates', 'scientificNote'],
        },
      },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw) as {
      decodedMessage?: string;
      originCoordinates?: string;
      scientificNote?: string;
    };

    if (!parsed.decodedMessage) {
      res.status(502).json({ error: 'Signal payload could not be parsed.' });
      return;
    }

    res.json({
      decodedMessage: parsed.decodedMessage,
      originCoordinates: parsed.originCoordinates ?? 'RA 19h 51m · Dec +22° 14′',
      scientificNote: parsed.scientificNote ?? 'Coherent narrowband phase modulation detected.',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Signal decode error.';
    console.error('Gemini decode-signal error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
