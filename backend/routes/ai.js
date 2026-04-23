// // /**
// //  * ai.js — AI-powered medical assistant routes
// //  * Uses Google Gemini API (free tier) — no OpenAI key required.
// //  * Set GEMINI_API_KEY in .env
// //  *
// //  * Routes:
// //  *   POST /api/ai/symptoms      — Symptom checker (patient/doctor)
// //  *   POST /api/ai/chat          — Medical chatbot (patient)
// //  *   POST /api/ai/prescription  — Prescription assistant (doctor only)
// //  */
// // const express  = require('express');
// // const router   = express.Router();
// // const https    = require('https');
// // const { protect }   = require('../middleware/auth');
// // const { authorize } = require('../middleware/roles');

// // const GEMINI_KEY    = process.env.GEMINI_API_KEY || '';
// // // const GEMINI_URL    = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;
// // // const GEMINI_VISION = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;

// // const GEMINI_URL    = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;
// // const GEMINI_VISION = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

// // /* ─── helper: call Gemini API ──────────────────────────────────────── */
// // async function callGemini(systemPrompt, userMessage) {
// //   const body = JSON.stringify({
// //     contents: [{
// //       parts: [{ text: `${systemPrompt}\n\nUser: ${userMessage}` }]
// //     }],
// //     generationConfig: { temperature: 0.4, maxOutputTokens: 800 }
// //   });

// //   return new Promise((resolve, reject) => {
// //     const url  = new URL(GEMINI_URL);
// //     const opts = {
// //       hostname: url.hostname,
// //       path:     url.pathname + url.search,
// //       method:   'POST',
// //       headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
// //     };

// //     const req = https.request(opts, (resp) => {
// //       let data = '';
// //       resp.on('data', chunk => { data += chunk; });
// //       resp.on('end', () => {
// //         try {
// //           const parsed = JSON.parse(data);
// //           const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response.';
// //           resolve(text);
// //         } catch { reject(new Error('Failed to parse AI response')); }
// //       });
// //     });
// //     req.on('error', reject);
// //     req.write(body);
// //     req.end();
// //   });
// // }

// // /* ─── Fallback when no API key set ─────────────────────────────────── */
// // function noKeyResponse(res) {
// //   return res.status(503).json({
// //     success: false,
// //     error: 'AI service not configured. Add GEMINI_API_KEY to backend/.env'
// //   });
// // }

// // // ── POST /api/ai/symptoms — Symptom Checker ───────────────────────────
// // router.post('/symptoms', protect, async (req, res) => {
// //   if (!GEMINI_KEY) return noKeyResponse(res);
// //   try {
// //     const { symptoms, age, gender } = req.body;
// //     if (!symptoms || symptoms.trim() === '') {
// //       return res.status(400).json({ success: false, error: 'Symptoms are required.' });
// //     }

// //     const system = `You are a medical symptom analysis assistant in a Hospital Management System.
// // A patient has provided their symptoms. Provide:
// // 1. List of 3-5 possible conditions (most likely first)
// // 2. Severity level (mild / moderate / urgent)
// // 3. Recommended next steps
// // 4. A note to always consult a doctor for proper diagnosis.
// // Keep the response concise, clear, and formatted with headings.
// // Patient info: Age: ${age || 'unknown'}, Gender: ${gender || 'unknown'}.
// // IMPORTANT: Always end with a disclaimer that this is AI-generated and not a substitute for professional medical advice.`;

// //     const response = await callGemini(system, `My symptoms are: ${symptoms}`);
// //     res.json({ success: true, result: response });
// //   } catch (err) {
// //     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
// //   }
// // });

// // // ── POST /api/ai/chat — Medical Chatbot ───────────────────────────────
// // router.post('/chat', protect, async (req, res) => {
// //   if (!GEMINI_KEY) return noKeyResponse(res);
// //   try {
// //     const { message, history = [] } = req.body;
// //     if (!message) return res.status(400).json({ success: false, error: 'Message is required.' });

// //     // Build conversation context
// //     const historyText = history
// //       .slice(-6) // last 3 exchanges
// //       .map(h => `${h.role === 'user' ? 'Patient' : 'Assistant'}: ${h.content}`)
// //       .join('\n');

// //     const system = `You are a friendly, professional medical assistant in a hospital app called MediCore HMS.
// // You help patients understand health information, medications, and general wellness.
// // Rules:
// // - Give safe, general medical information only
// // - Never diagnose or prescribe
// // - Always recommend consulting their doctor for specific concerns
// // - Be warm, empathetic, and clear
// // - Keep responses under 150 words
// // - If question is about emergencies, say "Please call emergency services (112) immediately"`;

// //     const fullMessage = historyText ? `Previous conversation:\n${historyText}\n\nPatient: ${message}` : message;
// //     const response = await callGemini(system, fullMessage);
// //     res.json({ success: true, reply: response });
// //   } catch (err) {
// //     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
// //   }
// // });

// // // ── POST /api/ai/prescription — AI Prescription Assistant (doctors only) ──
// // router.post('/prescription', protect, authorize('admin', 'doctor'), async (req, res) => {
// //   if (!GEMINI_KEY) return noKeyResponse(res);
// //   try {
// //     const { symptoms, diagnosis, patientAge, patientAllergies } = req.body;
// //     if (!symptoms && !diagnosis) {
// //       return res.status(400).json({ success: false, error: 'Symptoms or diagnosis required.' });
// //     }

// //     const system = `You are an AI prescription assistant for doctors in a Hospital Management System.
// // Based on symptoms and diagnosis, suggest a standard treatment plan including medicines.
// // Format your response EXACTLY as JSON with this structure:
// // {
// //   "suggestedMedicines": [
// //     { "name": "...", "dosage": "...", "frequency": "...", "duration": "...", "notes": "..." }
// //   ],
// //   "recommendedTests": ["test1", "test2"],
// //   "generalInstructions": "...",
// //   "followUpDays": 7
// // }
// // Patient allergies: ${patientAllergies || 'none known'}, Age: ${patientAge || 'adult'}.
// // Use only generic drug names. Output ONLY valid JSON, nothing else.`;

// //     const raw = await callGemini(system, `Symptoms: ${symptoms || ''}. Diagnosis: ${diagnosis || ''}`);

// //     // Extract JSON from response
// //     const jsonMatch = raw.match(/\{[\s\S]*\}/);
// //     if (!jsonMatch) {
// //       return res.status(500).json({ success: false, error: 'Could not parse AI suggestion.' });
// //     }
// //     const suggestion = JSON.parse(jsonMatch[0]);
// //     res.json({ success: true, suggestion });
// //   } catch (err) {
// //     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
// //   }
// // });

// // module.exports = router;

// /**
//  * ai.js — AI-powered medical assistant routes
//  * Uses Google Gemini API (free tier) — no OpenAI key required.
//  * Set GEMINI_API_KEY in .env
//  *
//  * Routes:
//  *   POST /api/ai/symptoms      — Symptom checker (patient/doctor)
//  *   POST /api/ai/chat          — Medical chatbot (patient)
//  *   POST /api/ai/prescription  — Prescription assistant (doctor only)
//  */
// const express  = require('express');
// const router   = express.Router();
// const https    = require('https');
// const { protect }   = require('../middleware/auth');
// const { authorize } = require('../middleware/roles');

// // Read key lazily so dotenv is always loaded first
// const getGeminiKey = () => process.env.GEMINI_API_KEY || '';
// const GEMINI_BASE  = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// /* ─── helper: call Gemini API ──────────────────────────────────────── */
// async function callGemini(systemPrompt, userMessage) {
//   const key = getGeminiKey();
//   console.log('🔑 GEMINI KEY present:', !!key, '| First 6 chars:', key.slice(0, 6));

//   const body = JSON.stringify({
//     contents: [{
//       parts: [{ text: `${systemPrompt}\n\nUser: ${userMessage}` }]
//     }],
//     generationConfig: { temperature: 0.4, maxOutputTokens: 800 }
//   });

//   return new Promise((resolve, reject) => {
//     const url  = new URL(`${GEMINI_BASE}?key=${key}`);
//     const opts = {
//       hostname: url.hostname,
//       path:     url.pathname + url.search,
//       method:   'POST',
//       headers:  { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
//     };

//     const req = https.request(opts, (resp) => {
//       let data = '';
//       resp.on('data', chunk => { data += chunk; });
//       resp.on('end', () => {
//         try {
//           const parsed = JSON.parse(data);
//           console.log('🤖 GEMINI RAW RESPONSE:', JSON.stringify(parsed, null, 2));
//           const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response.';
//           resolve(text);
//         } catch (e) {
//           console.log('❌ GEMINI PARSE ERROR:', e.message, '| Raw data:', data);
//           reject(new Error('Failed to parse AI response'));
//         }
//       });
//     });
//     req.on('error', (e) => {
//       console.log('❌ GEMINI REQUEST ERROR:', e.message);
//       reject(e);
//     });
//     req.write(body);
//     req.end();
//   });
// }

// /* ─── Fallback when no API key set ─────────────────────────────────── */
// function noKeyResponse(res) {
//   return res.status(503).json({
//     success: false,
//     error: 'AI service not configured. Add GEMINI_API_KEY to backend/.env'
//   });
// }

// // ── POST /api/ai/symptoms — Symptom Checker ───────────────────────────
// router.post('/symptoms', protect, async (req, res) => {
//   if (!getGeminiKey()) return noKeyResponse(res);
//   try {
//     const { symptoms, age, gender } = req.body;
//     if (!symptoms || symptoms.trim() === '') {
//       return res.status(400).json({ success: false, error: 'Symptoms are required.' });
//     }

//     const system = `You are a medical symptom analysis assistant in a Hospital Management System.
// A patient has provided their symptoms. Provide:
// 1. List of 3-5 possible conditions (most likely first)
// 2. Severity level (mild / moderate / urgent)
// 3. Recommended next steps
// 4. A note to always consult a doctor for proper diagnosis.
// Keep the response concise, clear, and formatted with headings.
// Patient info: Age: ${age || 'unknown'}, Gender: ${gender || 'unknown'}.
// IMPORTANT: Always end with a disclaimer that this is AI-generated and not a substitute for professional medical advice.`;

//     const response = await callGemini(system, `My symptoms are: ${symptoms}`);
//     res.json({ success: true, result: response });
//   } catch (err) {
//     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
//   }
// });

// // ── POST /api/ai/chat — Medical Chatbot ───────────────────────────────
// router.post('/chat', protect, async (req, res) => {
//   if (!getGeminiKey()) return noKeyResponse(res);
//   try {
//     const { message, history = [] } = req.body;
//     if (!message) return res.status(400).json({ success: false, error: 'Message is required.' });

//     // Build conversation context
//     const historyText = history
//       .slice(-6)
//       .map(h => `${h.role === 'user' ? 'Patient' : 'Assistant'}: ${h.content}`)
//       .join('\n');

//     const system = `You are a friendly, professional medical assistant in a hospital app called MediCore HMS.
// You help patients understand health information, medications, and general wellness.
// Rules:
// - Give safe, general medical information only
// - Never diagnose or prescribe
// - Always recommend consulting their doctor for specific concerns
// - Be warm, empathetic, and clear
// - Keep responses under 150 words
// - If question is about emergencies, say "Please call emergency services (112) immediately"`;

//     const fullMessage = historyText ? `Previous conversation:\n${historyText}\n\nPatient: ${message}` : message;
//     const response = await callGemini(system, fullMessage);
//     res.json({ success: true, reply: response });
//   } catch (err) {
//     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
//   }
// });

// // ── POST /api/ai/prescription — AI Prescription Assistant (doctors only) ──
// router.post('/prescription', protect, authorize('admin', 'doctor'), async (req, res) => {
//   if (!getGeminiKey()) return noKeyResponse(res);
//   try {
//     const { symptoms, diagnosis, patientAge, patientAllergies } = req.body;
//     if (!symptoms && !diagnosis) {
//       return res.status(400).json({ success: false, error: 'Symptoms or diagnosis required.' });
//     }

//     const system = `You are an AI prescription assistant for doctors in a Hospital Management System.
// Based on symptoms and diagnosis, suggest a standard treatment plan including medicines.
// Format your response EXACTLY as JSON with this structure:
// {
//   "suggestedMedicines": [
//     { "name": "...", "dosage": "...", "frequency": "...", "duration": "...", "notes": "..." }
//   ],
//   "recommendedTests": ["test1", "test2"],
//   "generalInstructions": "...",
//   "followUpDays": 7
// }
// Patient allergies: ${patientAllergies || 'none known'}, Age: ${patientAge || 'adult'}.
// Use only generic drug names. Output ONLY valid JSON, nothing else.`;

//     const raw = await callGemini(system, `Symptoms: ${symptoms || ''}. Diagnosis: ${diagnosis || ''}`);

//     // Extract JSON from response
//     const jsonMatch = raw.match(/\{[\s\S]*\}/);
//     if (!jsonMatch) {
//       return res.status(500).json({ success: false, error: 'Could not parse AI suggestion.' });
//     }
//     const suggestion = JSON.parse(jsonMatch[0]);
//     res.json({ success: true, suggestion });
//   } catch (err) {
//     res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
//   }
// });

// module.exports = router;

/**
 * ai.js — AI-powered medical assistant routes
 * Uses Groq API (free tier) — fast, generous limits.
 * Set GROQ_API_KEY in .env
 *
 * Routes:
 *   POST /api/ai/symptoms      — Symptom checker (patient/doctor)
 *   POST /api/ai/chat          — Medical chatbot (patient)
 *   POST /api/ai/prescription  — Prescription assistant (doctor only)
 */
const express  = require('express');
const router   = express.Router();
const https    = require('https');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

const getGroqKey = () => process.env.GROQ_API_KEY || '';
const GROQ_HOST  = 'api.groq.com';
const GROQ_PATH  = '/openai/v1/chat/completions';
// const GROQ_MODEL = 'llama3-8b-8192'; // free, fast, great for medical Q&A
const GROQ_MODEL = 'llama-3.3-70b-versatile';

/* ─── helper: call Groq API ─────────────────────────────────────────── */
async function callGroq(systemPrompt, userMessage) {
  const key = getGroqKey();
  console.log('🔑 GROQ KEY present:', !!key, '| First 6 chars:', key.slice(0, 6));

  const body = JSON.stringify({
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userMessage  }
    ],
    temperature: 0.4,
    max_tokens: 800,
  });

  return new Promise((resolve, reject) => {
    const opts = {
      hostname: GROQ_HOST,
      path:     GROQ_PATH,
      method:   'POST',
      headers:  {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${key}`,
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(opts, (resp) => {
      let data = '';
      resp.on('data', chunk => { data += chunk; });
      resp.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          console.log('🤖 GROQ RAW RESPONSE:', JSON.stringify(parsed, null, 2));
          const text = parsed?.choices?.[0]?.message?.content || 'No response.';
          resolve(text);
        } catch (e) {
          console.log('❌ GROQ PARSE ERROR:', e.message, '| Raw:', data);
          reject(new Error('Failed to parse AI response'));
        }
      });
    });

    req.on('error', (e) => {
      console.log('❌ GROQ REQUEST ERROR:', e.message);
      reject(e);
    });

    req.write(body);
    req.end();
  });
}

/* ─── Fallback when no API key set ─────────────────────────────────── */
function noKeyResponse(res) {
  return res.status(503).json({
    success: false,
    error: 'AI service not configured. Add GROQ_API_KEY to backend/.env',
  });
}

// ── POST /api/ai/symptoms — Symptom Checker ───────────────────────────
router.post('/symptoms', protect, async (req, res) => {
  if (!getGroqKey()) return noKeyResponse(res);
  try {
    const { symptoms, age, gender } = req.body;
    if (!symptoms || symptoms.trim() === '') {
      return res.status(400).json({ success: false, error: 'Symptoms are required.' });
    }

    const system = `You are a medical symptom analysis assistant in a Hospital Management System.
A patient has provided their symptoms. Provide:
1. List of 3-5 possible conditions (most likely first)
2. Severity level (mild / moderate / urgent)
3. Recommended next steps
4. A note to always consult a doctor for proper diagnosis.
Keep the response concise, clear, and formatted with headings.
Patient info: Age: ${age || 'unknown'}, Gender: ${gender || 'unknown'}.
IMPORTANT: Always end with a disclaimer that this is AI-generated and not a substitute for professional medical advice.`;

    const response = await callGroq(system, `My symptoms are: ${symptoms}`);
    res.json({ success: true, result: response });
  } catch (err) {
    res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
  }
});

// ── POST /api/ai/chat — Medical Chatbot ───────────────────────────────
router.post('/chat', protect, async (req, res) => {
  if (!getGroqKey()) return noKeyResponse(res);
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'Message is required.' });

    const historyText = history
      .slice(-6)
      .map(h => `${h.role === 'user' ? 'Patient' : 'Assistant'}: ${h.content}`)
      .join('\n');

    const system = `You are a friendly, professional medical assistant in a hospital app called MediCore HMS.
You help patients understand health information, medications, and general wellness.
Rules:
- Give safe, general medical information only
- Never diagnose or prescribe
- Always recommend consulting their doctor for specific concerns
- Be warm, empathetic, and clear
- Keep responses under 150 words
- If question is about emergencies, say "Please call emergency services (112) immediately"`;

    const fullMessage = historyText
      ? `Previous conversation:\n${historyText}\n\nPatient: ${message}`
      : message;

    const response = await callGroq(system, fullMessage);
    res.json({ success: true, reply: response });
  } catch (err) {
    res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
  }
});

// ── POST /api/ai/prescription — AI Prescription Assistant (doctors only) ──
router.post('/prescription', protect, authorize('admin', 'doctor'), async (req, res) => {
  if (!getGroqKey()) return noKeyResponse(res);
  try {
    const { symptoms, diagnosis, patientAge, patientAllergies } = req.body;
    if (!symptoms && !diagnosis) {
      return res.status(400).json({ success: false, error: 'Symptoms or diagnosis required.' });
    }

    const system = `You are an AI prescription assistant for doctors in a Hospital Management System.
Based on symptoms and diagnosis, suggest a standard treatment plan including medicines.
Format your response EXACTLY as JSON with this structure:
{
  "suggestedMedicines": [
    { "name": "...", "dosage": "...", "frequency": "...", "duration": "...", "notes": "..." }
  ],
  "recommendedTests": ["test1", "test2"],
  "generalInstructions": "...",
  "followUpDays": 7
}
Patient allergies: ${patientAllergies || 'none known'}, Age: ${patientAge || 'adult'}.
Use only generic drug names. Output ONLY valid JSON, nothing else.`;

    const raw = await callGroq(system, `Symptoms: ${symptoms || ''}. Diagnosis: ${diagnosis || ''}`);

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ success: false, error: 'Could not parse AI suggestion.' });
    }
    const suggestion = JSON.parse(jsonMatch[0]);
    res.json({ success: true, suggestion });
  } catch (err) {
    res.status(500).json({ success: false, error: 'AI service error: ' + err.message });
  }
});

module.exports = router;