// Calls Gemini with the key kept in Vercel (GEMINI_API_KEY), so it never reaches the browser.
const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
module.exports = async (req, res) => {
  const fail = (code, message) => res.status(code).json({ error: { message } });
  if (req.method !== 'POST') return fail(405, 'Use POST.');
  if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return fail(403, 'Not allowed from this site.');
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail(500, 'GEMINI_API_KEY is not set in Vercel.');
  const { model, body } = req.body || {};
  if (!MODELS.includes(model) || !body || JSON.stringify(body).length > 60000) return fail(400, 'Bad request.');
  body.generationConfig = { responseMimeType: 'application/json', maxOutputTokens: 32000 };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ systemInstruction: body.systemInstruction, contents: body.contents, generationConfig: body.generationConfig })
  });
  res.status(r.status).json(await r.json());
};
