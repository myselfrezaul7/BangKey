import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT ?? 3000);
let aiClient: GoogleGenAI | null = null;
let desktopVoiceActive = false;
let desktopVoiceReady = false;
const desktopVoiceQueue: string[] = [];

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

function sanitizeModelOutput(raw: string): string {
  return raw
    .replace(/^```(bangla|bengali|text|json)?/i, '')
    .replace(/```$/g, '')
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/^(transcription|ট্রান্সক্রিপশন|অনুবাদ|বক্তব্য):\s*/i, '')
    .trim();
}

function applySpokenBanglaCommands(input: string): string {
  return input
    .replace(/\s*(নতুন লাইন|নিউ লাইন|পরের লাইন)\s*/g, '\n')
    .replace(/\s*(দাঁড়ি|দাঁড়ি|ফুল স্টপ|ফুলস্টপ)\s*/g, '। ')
    .replace(/\s*(কমা)\s*/g, ', ')
    .replace(/\s*(প্রশ্নচিহ্ন|প্রশ্নবোধক চিহ্ন|কোয়েশ্চেন মার্ক)\s*/g, '? ')
    .replace(/\s*(বিস্ময়চিহ্ন|বিস্ময়সূচক চিহ্ন)\s*/g, '! ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

async function startServer() {
  const app = express();

  // Support up to 25MB for audio base64 uploads
  app.use(express.json({ limit: '25mb' }));

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      app: 'BangKey',
      status: 'ok',
      hasApiKey: !!process.env.GEMINI_API_KEY,
    });
  });

  // Loopback relay used by the optional Windows voice shortcut. Only the local BangKey page
  // posts recognized speech; the AutoHotkey companion polls and types it into the foreground app.
  app.post('/api/desktop-voice/start', (_req, res) => {
    desktopVoiceQueue.length = 0;
    desktopVoiceActive = true;
    desktopVoiceReady = false;
    res.json({ ok: true });
  });
  app.post('/api/desktop-voice/stop', (_req, res) => {
    desktopVoiceActive = false;
    desktopVoiceReady = false;
    res.json({ ok: true });
  });
  app.post('/api/desktop-voice/ready', (req, res) => {
    desktopVoiceReady = !!req.body?.ready;
    res.json({ ok: true });
  });
  app.post('/api/desktop-voice/chunk', (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text : '';
    if (desktopVoiceActive && text.trim()) desktopVoiceQueue.push(text);
    res.json({ ok: true });
  });
  app.get('/api/desktop-voice/status', (_req, res) => {
    res.json({ active: desktopVoiceActive, ready: desktopVoiceReady });
  });
  app.get('/api/desktop-voice/next', (_req, res) => {
    res.setHeader('X-BangKey-Voice-Active', desktopVoiceActive ? '1' : '0');
    res.setHeader('X-BangKey-Voice-Ready', desktopVoiceReady ? '1' : '0');
    res.type('text/plain').send(desktopVoiceQueue.shift() ?? '');
  });

  // Google Gemini Bangla AI Transliterate & Smart Grammar/Tone Polish
  app.post('/api/ai-transliterate', async (req, res) => {
    try {
      const { text, mode = 'polish' } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'টেক্সট প্রদান করা হয়নি (No text provided)' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(401).json({
          error: 'Google Gemini API key পাওয়া যায়নি।',
          needsKey: true,
        });
      }

      const ai = getAiClient();

      let systemInstruction = '';
      if (mode === 'formal') {
        systemInstruction = `You are an expert Bengali (Bangla) editor specializing in formal, polished, professional Bengali (প্রমিত ও আনুষ্ঠানিক বাংলা).
Rewrite the user's Bengali text into clear, respectful, formal Bengali suitable for emails, applications, or official communication.
Rules:
1. Fix all spelling, conjuncts (যুক্তবর্ণ), and grammar according to Bangla Academy standards.
2. Insert crisp Bengali punctuation (দাঁড়ি ।, কমা ,, প্রশ্নচিহ্ন ?).
3. Preserve the original meaning completely.
4. Return ONLY the refined Bengali text with NO explanations, quotes, or markdown.`;
      } else if (mode === 'casual') {
        systemInstruction = `You are an expert Bengali (Bangla) editor specializing in natural, warm, conversational Bengali (সাবলীল চলিত বাংলা).
Polish the user's text so it sounds friendly, natural, and effortless to read while keeping their exact meaning.
Rules:
1. Fix typos, phonetic errors, and compound letters (যুক্তবর্ণ).
2. Add natural Bengali punctuation (দাঁড়ি ।, কমা ,, ?, !).
3. Return ONLY the polished Bengali text with NO explanations, quotes, or markdown.`;
      } else if (mode === 'polish') {
        systemInstruction = `You are an ultra-fast, expert Bengali (Bangla) proofreader and editor.
The user provides Bengali text that may have typos, phonetic mistakes, or missing punctuation.
Your job:
1. Correct all spelling and phonetic mistakes according to Bangla Academy standard rules.
2. Fix all compound letters (যুক্তবর্ণ) correctly.
3. Automatically add natural Bengali punctuation marks (দাঁড়ি ।, কমা ,, ?, !).
4. Preserve the original tone and vocabulary.
5. Return ONLY the polished Bengali text. Absolutely NO explanations, labels, or markdown.`;
      } else {
        systemInstruction = `You are an ultra-fast, state-of-the-art Bengali (Bangla) phonetic transliteration engine like Avro Keyboard.
The user provides phonetic English (Banglish) words or sentences.
Your job:
1. Convert the phonetic English into natural, grammatically correct Bengali script (বাংলা লিপি).
2. Render all conjuncts/যুক্তবর্ণ and vowel signs/কার correctly.
3. Automatically append appropriate Bengali punctuation marks (দাঁড়ি ।, কমা ,, প্রশ্নচিহ্ন ?).
4. Keep English technical acronyms natural where appropriate.
5. Return ONLY the final converted Bengali text. Absolutely NO markdown, greetings, or explanations.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [{ text }],
        config: {
          systemInstruction,
        },
      });

      const result = sanitizeModelOutput(response.text || '');

      return res.json({
        success: true,
        result,
      });
    } catch (err: unknown) {
      console.error('AI Transliterate error:', err);
      const message = err instanceof Error ? err.message : 'এআই রূপান্তর করতে ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
      return res.status(500).json({ error: message });
    }
  });

  // Google Gemini Bangla Voice Dictation Endpoint (gemini-3.5-transcribe + gemini-4-hydrogen cleanup)
  app.post('/api/dictate', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', liveDraft = '', durationSeconds = 0 } = req.body;

      if (!audioBase64 && !liveDraft?.trim()) {
        return res.status(400).json({
          error: 'কোনো অডিও বা বক্তব্যের তথ্য পাওয়া যায়নি (No audio or draft text provided)',
        });
      }

      if (!process.env.GEMINI_API_KEY) {
        if (liveDraft && liveDraft.trim()) {
          let fallback = applySpokenBanglaCommands(liveDraft.trim());
          if (!/[।?!\n]$/.test(fallback)) fallback += '।';
          return res.json({
            success: true,
            transcript: fallback,
            words: fallback.split(/\s+/).filter(Boolean).length,
            durationSeconds,
          });
        }
        return res.status(401).json({
          error: 'Google Gemini API key পাওয়া যায়নি।',
          needsKey: true,
        });
      }

      const ai = getAiClient();
      const cleanMimeType = (mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
      let rawTranscript = '';

      // 1. Primary audio transcription with dedicated Gemini 3.5 Transcribe model
      if (audioBase64) {
        try {
          const audioPart = {
            inlineData: {
              mimeType: cleanMimeType,
              data: audioBase64,
            },
          };

          const transcribePrompt = liveDraft?.trim()
            ? `Transcribe the complete spoken Bengali (Bangla) audio accurately from beginning to end in natural Bengali Unicode script (বাংলা লিপি). Do not skip or truncate any sentence. Browser speech draft for context only: """${liveDraft.trim()}"""`
            : 'Transcribe the complete spoken Bengali (Bangla) audio accurately from beginning to end in natural Bengali Unicode script (বাংলা লিপি). Output only the Bengali transcript.';

          const response = await ai.models.generateContent({
            model: 'gemini-3.5-transcribe',
            contents: { parts: [audioPart, { text: transcribePrompt }] },
          });
          rawTranscript = sanitizeModelOutput(response.text || '');
        } catch (transcribeErr: unknown) {
          console.warn('gemini-3.5-transcribe failed, falling back to draft cleanup:', transcribeErr);
        }
      }

      // Safeguard against truncation compared to live browser draft
      const baselineDraft = liveDraft?.trim() ? applySpokenBanglaCommands(liveDraft.trim()) : '';
      let transcriptToPolish = rawTranscript;

      if (baselineDraft) {
        const draftWords = baselineDraft.split(/\s+/).filter(Boolean);
        const rawWords = rawTranscript.split(/\s+/).filter(Boolean);
        if (!rawTranscript || (draftWords.length >= 6 && rawWords.length < draftWords.length * 0.45)) {
          transcriptToPolish = baselineDraft;
        }
      }

      // 2. Punctuation, spoken-command conversion & Bangla Academy normalization via gemini-4-hydrogen
      let finalTranscript = transcriptToPolish;
      if (transcriptToPolish) {
        try {
          const polishSystem = `You are an expert Bengali (Bangla) voice dictation formatter.
Convert the raw dictated Bengali speech into clean, natural Bengali Unicode script (বাংলা লিপি):
1. Preserve EVERY sentence and word spoken—never summarize or omit anything.
2. Convert spoken punctuation words into actual marks ("দাঁড়ি" -> ।, "কমা" -> ,, "প্রশ্নচিহ্ন" -> ?, "নতুন লাইন" -> newline).
3. Fix Bengali spelling, vowel signs (কার), and conjuncts (যুক্তবর্ণ).
4. Add natural Bengali punctuation (দাঁড়ি ।, কমা ,, ?, !) where appropriate.
5. Output ONLY the final Bengali text with no quotes, labels, or markdown.`;

          const polished = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: [{ text: transcriptToPolish }],
            config: {
              systemInstruction: polishSystem,
            },
          });

          const cleaned = sanitizeModelOutput(polished.text || '');
          if (cleaned) {
            finalTranscript = cleaned;
          }
        } catch (polishErr: unknown) {
          console.warn('Dictation polish step skipped:', polishErr);
          finalTranscript = applySpokenBanglaCommands(transcriptToPolish);
        }
      }

      if (finalTranscript && !/[।?!\n]$/.test(finalTranscript)) {
        finalTranscript += '।';
      }

      if (!finalTranscript) {
        return res.status(422).json({
          error: 'কোনো স্পষ্ট বাংলা কথা সনাক্ত করা যায়নি। অনুগ্রহ করে আবার স্পষ্ট করে বলুন।',
        });
      }

      const words = finalTranscript.split(/\s+/).filter(Boolean).length;

      return res.json({
        success: true,
        transcript: finalTranscript,
        words,
        durationSeconds,
      });
    } catch (err: unknown) {
      console.error('Dictation error:', err);
      const message = err instanceof Error ? err.message : 'ভয়েস ডিক্টেশন রূপান্তর করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।';
      return res.status(500).json({ error: message });
    }
  });

  // Google Gemini AI 80s Style Bangla Letter (আশির দশকের বাংলা চিঠি) Generator
  app.post('/api/ai-letter', async (req, res) => {
    try {
      const {
        text = '',
        letterType = 'family',
        senderName = '',
        receiverName = '',
        place = 'ঢাকা',
        eraYear = '১৯৮৫',
      } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({
          error: 'চিঠির কোনো বিবরণ বা বিষয়বস্তু দেওয়া হয়নি (No letter draft provided)',
        });
      }

      const generateFallback80sLetter = () => {
        let blessing = 'এলাহী ভরসা';
        let salutation = 'শ্রদ্ধাস্পদেষু আব্বাজান,';
        let closing = `ইতি,\nআপনারই স্নেহের সন্তান\n${senderName || 'আপনার খোকা'}`;
        let postscript = 'পুনশ্চ: ডাকপিয়নের সাইকেলের ঘণ্টার অপেক্ষায় দিন গুনছি। পত্রের উত্তর দ্রুত দিও।';

        if (letterType === 'love') {
          blessing = 'হৃদয়স্পন্দনে';
          salutation = receiverName ? `হৃদয়ের মণিকোঠায় প্রিয় ${receiverName},` : 'পরম প্রিয়তমেষু,';
          closing = `ইতি,\nতোমারই একান্ত অনুগত\n${senderName || 'তোমার চিরদিনের'}`;
          postscript = 'পুনশ্চ: নীল খামে তোমার উত্তরের প্রতীক্ষায় প্রতিটি বিকেল কাটবে।';
        } else if (letterType === 'friend') {
          blessing = 'দোস্ত ভরসা';
          salutation = receiverName ? `প্রিয় বন্ধু ${receiverName},` : 'প্রিয় বন্ধু শফিক, দোস্ত আমার,';
          closing = `ইতি,\nতোরই আজীবনের দোস্ত\n${senderName || 'রফিক'}`;
          postscript = 'পুনশ্চ: সামনের অবকাশে দেখা হবে আশা রাখি। কুশলে থেকো।';
        } else if (letterType === 'probash') {
          blessing = 'আল্লাহ ভরসা • By Air Mail';
          salutation = receiverName ? `শ্রদ্ধেয়া ${receiverName},` : 'শ্রদ্ধেয়া আম্মাজান ও বাড়ির সকলে,';
          closing = `ইতি,\nআপনাদেরই পরবাসী সন্তান\n${senderName || 'রফিক'}`;
          postscript = 'পুনশ্চ: পরের চালানে কাশ্মীরি শাল ও সুরমা পাঠাইব ইনশাআল্লাহ।';
        } else if (letterType === 'formal') {
          blessing = 'বিসমিল্লাহির রাহমানির রাহিম';
          salutation = receiverName ? `বরাবর,\n${receiverName}` : 'মহোদয়,';
          closing = `বিনীত নিবেদক,\n${senderName || 'নিবেদক'}`;
          postscript = 'সংযুক্তি: প্রাসঙ্গিক প্রয়োজনীয় কাগজপত্রাদি।';
        }

        const paragraphs = [
          'পত্রের শুরুতে আমার বুকভরা ভালোবাসা ও সশ্রদ্ধ সালাম গ্রহণ করিবেন। আশা করি পরম করুণাময়ের অশেষ মেহেরবানীতে বাড়ির সকলে কুশলেই আছেন। অনেকদিন যাবত আপনার কোনো চিঠিপত্র না পাইয়া মনটা ভীষন ব্যাকুল হইয়া ছিল।',
          text.trim(),
          'এখানে আমার দিনকাল একপ্রকার কাটিয়া যাইতেছে। তবে মনটা সদাই বাড়ির উঠোন আর চেনা মুখগুলোর পানে টানিয়া রাখে। চিঠির উত্তর শীঘ্র পাঠাইবেন, ডাকপিয়নের পথ চাহিয়া থাকিব।',
        ];

        return {
          blessingHeader: blessing,
          placeAndDate: `${place || 'ঢাকা'}, ১২ই আশ্বিন, ১৩৯২ বঙ্গাব্দ (${eraYear} খ্রিষ্টাব্দ)`,
          salutation,
          paragraphs,
          closing,
          postscript,
          vintageStampText: `বাংলাদেশ ডাক • ৫০ পয়সা • ${eraYear} জিপিও ঢাকা`,
          envelope: {
            sender: `প্রেরক: ${senderName || 'রফিক আহমেদ'}\nপো: শান্তিনগর, ঢাকা-১০০০`,
            receiver: `প্রাপক: ${receiverName || 'জনাব শামসুল হক'}\nগ্রাম: আনন্দপুর, পো: সোনাইমুড়ী, জেলা: নোয়াখালী`,
          },
        };
      };

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          success: true,
          letter: generateFallback80sLetter(),
          mode: 'fallback',
        });
      }

      const ai = getAiClient();
      const systemInstruction = `You are an elite Bengali literature scholar, epistolary master, and nostalgic writer specializing in 1980s (আশির দশক) Bangladeshi & Bengali personal letters (ঐতিহ্যবাহী বাংলা চিঠিপত্র).
Transform the user's message/draft into an authentic, deeply moving, elegantly phrased 1980s Bengali letter with blessing header, authentic 80s date (${place || 'ঢাকা'}, ${eraYear}), salutation, nostalgic 80s prose paragraphs preserving all user details, closing, postscript (পুনশ্চ), vintage stamp text, and sender/receiver envelope addresses.

OUTPUT FORMAT:
Output strictly valid JSON with no markdown backticks or extra text:
{
  "blessingHeader": "string",
  "placeAndDate": "string",
  "salutation": "string",
  "paragraphs": ["paragraph 1", "paragraph 2", "paragraph 3"],
  "closing": "string",
  "postscript": "string",
  "vintageStampText": "string",
  "envelope": {
    "sender": "string",
    "receiver": "string"
  }
}`;

      const userPrompt = `চিঠির বিষয়বস্তু ও খসড়া:
${text}

চিঠির ধরণ: ${letterType}
প্রেরক (লেখক): ${senderName || 'অজ্ঞাত/খোকা'}
প্রাপক (যার কাছে লেখা): ${receiverName || 'প্রিয়জন'}
স্থান: ${place}
সাল/সময়: আশির দশক (${eraYear})

দয়া করে এটিকে একটি নিখুঁত ও হৃদস্পর্শী আশির দশকের বাংলা চিঠিতে রূপান্তর করে JSON আকারে দিন।`;

      let rawContent = '';
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [{ text: userPrompt }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
          },
        });
        rawContent = (response.text || '').trim();
      } catch (err: unknown) {
        console.warn('gemini-4-hydrogen unavailable for letter, using fallback:', err);
      }

      const cleanJson = rawContent
        .replace(/^```json/i, '')
        .replace(/^```/i, '')
        .replace(/```$/g, '')
        .trim();

      let letterData;
      try {
        letterData = JSON.parse(cleanJson);
      } catch {
        letterData = generateFallback80sLetter();
      }

      return res.json({
        success: true,
        letter: letterData,
      });
    } catch (err: unknown) {
      console.error('AI Letter generation error:', err);
      const message = err instanceof Error ? err.message : 'চিঠি তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।';
      return res.status(500).json({ error: message });
    }
  });

  // Vite development middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`BangKey server running on http://127.0.0.1:${PORT}`);
  });
}

startServer();
