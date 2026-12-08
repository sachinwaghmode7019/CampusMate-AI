/**
 * Vercel Serverless Function: /api/ai-doubt
 * Securely calls Gemini API using server-side GEMINI_API_KEY.
 * Never exposes API keys to the frontend bundle.
 */

const LANGUAGE_INSTRUCTIONS = {
  English: 'Respond clearly in English.',
  Hindi: 'Respond clearly in Hindi (Devanagari script), keeping technical programming/engineering terms readable.',
  Marathi: 'Respond clearly in Marathi (Devanagari script), keeping technical programming/engineering terms readable.'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(200).json({
      mode: 'demo',
      configured: false,
      message: 'GEMINI_API_KEY is not configured on the server.'
    });
  }

  try {
    const { question, subject = 'General', language = 'English', history = [] } = req.body || {};

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'A valid question is required.' });
    }

    const cleanQuestion = question.trim().slice(0, 2000);
    const langRule = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.English;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    const systemInstruction = [
      'You are CampusMate AI, an expert college academic tutor for engineering, computer science, mathematics, and science students.',
      `Current Subject Focus: ${subject}.`,
      langRule,
      'Provide accurate, structured, step-by-step explanations with formulas or clean code blocks where relevant.',
      'End with a quick 1-line summary or practice tip.'
    ].join(' ');

    const recentTurns = Array.isArray(history)
      ? history.slice(-6).map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(item.content || '').slice(0, 1000) }]
        }))
      : [];

    const payload = {
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      contents: [
        ...recentTurns,
        {
          role: 'user',
          parts: [{ text: cleanQuestion }]
        }
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1200
      }
    };

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({
        mode: 'error',
        configured: true,
        error: `AI provider returned ${response.status}`,
        details: errText.slice(0, 300)
      });
    }

    const data = await response.json();
    const answer =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('\n') || '';

    if (!answer) {
      return res.status(502).json({
        mode: 'error',
        configured: true,
        error: 'Empty response received from AI provider.'
      });
    }

    return res.status(200).json({
      mode: 'live',
      configured: true,
      model,
      answer
    });
  } catch (error) {
    return res.status(500).json({
      mode: 'error',
      error: error?.message || 'Unexpected AI proxy error'
    });
  }
}
