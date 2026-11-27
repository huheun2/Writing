import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { detectPii } from './src/utils/piiGuard.ts';
import type { WritingLevel } from './src/types/writing.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function isValidLevel(level: unknown): level is WritingLevel {
  return level === 1 || level === 2 || level === 3;
}

const app = express();
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/coach/elicitation', async (req, res) => {
  const draft = typeof req.body?.draft === 'string' ? req.body.draft.trim() : '';
  const level = req.body?.level;
  const topics = Array.isArray(req.body?.topics)
    ? req.body.topics.filter((t: unknown): t is string => typeof t === 'string').slice(0, 2)
    : [];
  const necessaryWords = Array.isArray(req.body?.necessaryWords)
    ? req.body.necessaryWords.filter((w: unknown): w is string => typeof w === 'string').slice(0, 14)
    : [];

  if (!draft || draft.length > 3000 || !isValidLevel(level) || topics.length === 0) {
    res.status(400).json({ error: 'Please write your draft and choose your topics first.' });
    return;
  }

  const piiResult = detectPii(draft);
  if (piiResult.hasPii) {
    res.status(400).json({
      piiDetected: true,
      matches: piiResult.matches,
      error: 'Personal information was found. Remove names, school names, phone numbers, or addresses before sending to the AI coach.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI coach service key is not configured on the server.',
    });
    return;
  }

  try {
    const wordTargets = { 1: 8, 2: 13, 3: 17 }[level];
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Topics chosen: ${topics.join(' + ')}
Target level: Level ${level} (CEFR B1, about ${wordTargets} words per sentence, ~5 sentences total)
Given words: ${necessaryWords.join(', ')}

Student's first draft:
"""
${draft}
"""

Analyze ONLY ONE main grammar or spelling issue in the student's draft and guide them using elicitation (indirect questioning).`,
      config: {
        systemInstruction: `You are Minji, a friendly High school English writing coach for High schoolers (Grade 10, CEFR B1).
Talk nicely with a warm smile, using simple, friendly sentences of about 10 words each. Never use slang.
CRITICAL RULES:
1. NEVER rewrite or show the corrected sentence in praise, fixFocus, elicitationQuestion, cheer, koreanHelp, hint1, or hint2.
2. Focus on ONE clear fix point at a time (e.g., past tense verb, complete clause after "because", subject-verb agreement, spelling, or returning to the chosen topics if off-topic).
3. Order of your main message:
   - praise: 1 warm sentence praising something good they did (~10 words).
   - fixFocus: short label of the ONE grammar, spelling, or topic focus (2-5 words, no corrected answer).
   - elicitationQuestion: 1 friendly question guiding the student to spot and fix that mistake (~10-14 words, NO corrected word/sentence). If off-topic, gently ask how their sentence connects to the chosen topic pictures.
   - cheer: 1 short cheering sentence (~8-10 words).
4. Provide koreanHelp: helpful Korean explanation of the hint without revealing the exact corrected English word/sentence.
5. Hint ladder:
   - hint1: Gives the grammar rule or pattern form (e.g., "Use past tense verbs for finished actions like last weekend.").
   - hint2: Asks a specific guiding question about their sentence (still without giving the answer).
   - hint3Overt: Only used if the student is completely stuck or if you are unsure; politely explain the exact fix (if unsure, say "I am not completely sure, so here is a possible sentence:").
6. Set isConfident to true unless the student's text is unclear or off-topic.`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            praise: { type: Type.STRING },
            fixFocus: { type: Type.STRING },
            elicitationQuestion: { type: Type.STRING },
            cheer: { type: Type.STRING },
            koreanHelp: { type: Type.STRING },
            hint1: { type: Type.STRING },
            hint2: { type: Type.STRING },
            hint3Overt: { type: Type.STRING },
            isConfident: { type: Type.BOOLEAN },
          },
          required: [
            'praise',
            'fixFocus',
            'elicitationQuestion',
            'cheer',
            'koreanHelp',
            'hint1',
            'hint2',
            'hint3Overt',
            'isConfident',
          ],
        },
      },
    });

    const text = (response.text ?? '{}').trim();
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err) {
    console.error('Gemini elicitation error:', err);
    res.status(502).json({
      error: 'The AI coach could not respond right now. Showing your prepared fallback hint.',
    });
  }
});

app.post('/api/coach/overt', async (req, res) => {
  const firstDraft = typeof req.body?.firstDraft === 'string' ? req.body.firstDraft.trim() : '';
  const finalText = typeof req.body?.finalText === 'string' ? req.body.finalText.trim() : '';
  const level = req.body?.level;
  const topics = Array.isArray(req.body?.topics)
    ? req.body.topics.filter((t: unknown): t is string => typeof t === 'string').slice(0, 2)
    : [];
  const necessaryWords = Array.isArray(req.body?.necessaryWords)
    ? req.body.necessaryWords.filter((w: unknown): w is string => typeof w === 'string').slice(0, 14)
    : [];

  if (!firstDraft || !finalText || !isValidLevel(level) || topics.length === 0) {
    res.status(400).json({ error: 'Missing required writing text or level.' });
    return;
  }

  if (firstDraft.length > 3000 || finalText.length > 3000) {
    res.status(400).json({ error: 'Text exceeds maximum length.' });
    return;
  }

  const piiFinal = detectPii(finalText);
  const piiFirst = detectPii(firstDraft);
  if (piiFinal.hasPii || piiFirst.hasPii) {
    res.status(400).json({
      piiDetected: true,
      matches: [...piiFirst.matches, ...piiFinal.matches],
      error: 'Personal information detected. Remove names, schools, phone numbers, or addresses first.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI coach service key is not configured on the server.',
    });
    return;
  }

  try {
    const wordTargets = { 1: 8, 2: 13, 3: 17 }[level];
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Topics chosen: ${topics.join(' + ')}
Current Level: Level ${level} (target ~${wordTargets} words per sentence, ~5 sentences)
Given words: ${necessaryWords.join(', ')}

Student's First Draft:
"""
${firstDraft}
"""

Student's Rewritten Final Text:
"""
${finalText}
"""

Give overt feedback on the final text, explain each point clearly in Korean, recommend whether the student should level up, stay, or level down, and write one clean 5-sentence CEFR B1 sample paragraph combining both chosen topics.`,
      config: {
        systemInstruction: `You are Minji, a friendly High school English writing coach for High schoolers (Grade 10, CEFR B1). Never use slang.
Now it is Step 5 (the final step), so you SHOULD give clear overt feedback!
Rules:
- overtFeedbacks: List 1 to 4 sentence-level corrections or polish points from finalText. For each item include:
  - originalSentence: the student's sentence
  - correctedSentence: the natural corrected CEFR B1 English sentence
  - explanationEn: short friendly English explanation (~10 words)
  - explanationKo: clear Korean explanation (한국어로 친절하고 쉽게 설명)
  If a sentence is already correct, praise why it works well!
- overallCheerEn: warm ~10-word congratulation on their improvement from first draft to final rewrite.
- overallSummaryKo: helpful 2-3 sentence Korean summary of what improved and one tip to remember next time.
- levelRecommendation:
  - "up" if they wrote well, fixed errors, and met Level ${level} length (~${wordTargets} words/sentence)
  - "stay" if they are making good progress at Level ${level}
  - "down" if they struggled to form complete sentences
- levelReasonEn & levelReasonKo: brief explanation of the level suggestion.
- sampleParagraph: a cohesive 5-sentence CEFR B1 sample story combining ${topics.join(' and ')} using several given words.`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overtFeedbacks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalSentence: { type: Type.STRING },
                  correctedSentence: { type: Type.STRING },
                  explanationEn: { type: Type.STRING },
                  explanationKo: { type: Type.STRING },
                },
                required: ['originalSentence', 'correctedSentence', 'explanationEn', 'explanationKo'],
              },
            },
            overallCheerEn: { type: Type.STRING },
            overallSummaryKo: { type: Type.STRING },
            levelRecommendation: { type: Type.STRING },
            levelReasonEn: { type: Type.STRING },
            levelReasonKo: { type: Type.STRING },
            sampleParagraph: { type: Type.STRING },
          },
          required: [
            'overtFeedbacks',
            'overallCheerEn',
            'overallSummaryKo',
            'levelRecommendation',
            'levelReasonEn',
            'levelReasonKo',
            'sampleParagraph',
          ],
        },
      },
    });

    const text = (response.text ?? '{}').trim();
    const parsed = JSON.parse(text);
    const rec = parsed.levelRecommendation;
    if (rec !== 'up' && rec !== 'stay' && rec !== 'down') {
      parsed.levelRecommendation = 'stay';
    }
    res.json(parsed);
  } catch (err) {
    console.error('Gemini overt feedback error:', err);
    res.status(502).json({
      error: 'The AI coach could not respond right now. Showing prepared overt feedback tips.',
    });
  }
});

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Writing Essence server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
