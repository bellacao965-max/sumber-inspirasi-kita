import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 10000;
app.use(cors());
app.use(express.json());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(__dirname));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Chat endpoint: try preferred model, fallback to gpt-3.5-turbo
app.post('/api/ai/chat', async (req, res) => {
  const prompt = req.body.prompt || 'Halo!';
  console.log('Prompt:', prompt);
  const preferred = process.env.OPENAI_MODEL || 'gpt-3.5-turbo'; // default to gpt-3.5
  try {
    const r = await openai.chat.completions.create({
      model: preferred,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
    });
    const reply = r.choices?.[0]?.message?.content || '';
    return res.json({ response: reply, model: preferred });
  } catch (err) {
    console.error('Chat error:', err?.message || err);
    // fallback explicitly to gpt-3.5 if preferred fails and isn't already gpt-3.5
    if (preferred !== 'gpt-3.5-turbo') {
      try {
        const r2 = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 600,
        });
        const reply2 = r2.choices?.[0]?.message?.content || '';
        return res.json({ response: reply2, model: 'gpt-3.5-turbo' });
      } catch (err2) {
        console.error('Fallback error:', err2?.message || err2);
        return res.status(500).json({ error: 'AI service unavailable' });
      }
    }
    return res.status(500).json({ error: 'AI service error', detail: err?.message || String(err) });
  }
});

// Preview endpoint for social thumbnails
app.get('/api/preview', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: 'url required' });
  try {
    const r = await fetch(url, { timeout: 10000 });
    const text = await r.text();
    const ogImage = (text.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["'][^>]*>/i) || [null, null])[1]
      || (text.match(/<meta[^>]+name=["']twitter:image["'][^>]*content=["']([^"']+)["'][^>]*>/i) || [null, null])[1];
    const ogTitle = (text.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["'][^>]*>/i) || [null, null])[1]
      || (text.match(/<title>([^<]+)<\/title>/i) || [null, null])[1];
    res.json({ ogImage, title: ogTitle });
  } catch (err) {
    console.error('Preview fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch preview', detail: String(err) });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
