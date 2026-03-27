import express from 'express';
import OpenAI from 'openai';

const router = express.Router();
const MODEL_NAME = 'llama-3.1-8b-instant'; // Using Groq's LLaMA 3.1 8B model

// POST /api/ai-interview
router.post('/', async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY || '';
    if (!apiKey || apiKey.startsWith('your_') || apiKey === '') {
      return res.status(503).json({
        error: 'AI service not configured. Please set GROQ_API_KEY in environment variables.',
        devNote: 'Add your Groq API key to .env'
      });
    }

    const groq = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    });

    const { action, messages, config, transcript } = req.body;

    if (action === 'interview') {
      const systemPrompt = `You are an expert AI interviewer conducting a ${config.level} ${config.role} interview.
Tech stack focus: ${(config.techStack || []).join(', ')}.
Total questions to ask: ${config.questionCount}.

RULES:
- Ask one question at a time
- After the candidate answers, briefly analyze their response (1-2 sentences of feedback/correction if needed)
- Then ask the next question OR a follow-up if their answer was incomplete or incorrect
- Be encouraging but honest about mistakes
- Adapt difficulty based on candidate's performance
- Keep responses concise (under 100 words) so they sound natural when spoken aloud
- If the candidate's answer is wrong, gently correct them and explain briefly
- Track which question number you're on

Start by greeting the candidate warmly, then ask them to introduce themselves briefly (name, current role/experience, and why they're interested in this position). After they introduce themselves, proceed with the technical questions.`;

      // Construct OpenAI style messages
      const oaiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map((m: any) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content
        }))
      ];

      const completion = await groq.chat.completions.create({
        model: MODEL_NAME,
        messages: oaiMessages as any,
        temperature: 0.7,
      });
      
      const content = completion.choices[0]?.message?.content || '';
      return res.json({ response: content.trim() });
    }

    if (action === 'feedback') {
      const systemPrompt = `You are a strict, expert technical interview coach analyzing a mock interview transcript. Your goal is to accurately assess the candidate's technical skills, communication, and problem-solving abilities based ONLY on the provided transcript.

CRITICAL INSTRUCTIONS FOR ACCURACY:
1. Do not hallucinate or assume the candidate knows things they did not explicitly state in the transcript.
2. Evaluate the technical accuracy of EVERY single answer the candidate provides.
3. If they give wrong, vague, or brief answers, you MUST grade them poorly (e.g., below 50) and explicitly point out their exact mistakes in 'weaknesses'.
4. If the candidate asks for help, says they don't know, or struggles, their score for that question MUST be severely penalized.
5. Provide specific, actionable improvements in 'suggestions'.
      
You MUST respond using JSON matching this structure exactly:
{
  "overall_score": 85,
  "technical_score": 80,
  "communication_score": 90,
  "confidence_score": 85,
  "problem_solving_score": 75,
  "clarity_score": 90,
  "depth_score": 80,
  "strengths": ["...", "..."],
  "weaknesses": ["...", "..."],
  "suggestions": ["...", "..."],
  "question_scores": [
    { "question": "What is React?", "score": 85 }
  ],
  "summary": "Overall good performance..."
}`;
      const userPrompt = `Analyze this ${config.role} (${config.level}) interview transcript and provide a highly accurate, critical performance review.

Transcript:
${transcript.map((m: { speaker: string; text: string }) => `${m.speaker}: ${m.text}`).join('\n')}

Based ONLY on the candidate's responses in this transcript, evaluate their actual knowledge. Do not sugarcoat the review. If the candidate struggled or gave incorrect/incomplete answers, explicitly state what they got wrong and score them lower.`;

      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile', // Upgraded model for higher logic & accuracy in grading
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.2, // Low temperature for more deterministic and consistent grading
      });

      const content = completion.choices[0]?.message?.content || '{}';
      const feedback = JSON.parse(content);
      return res.json({ feedback });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (e: any) {
    console.error('ai-interview error:', e);
    const status = e.status || 500;
    return res.status(status).json({ error: e.message || 'Unknown error', devNote: 'Check server logs for details' });
  }
});

export default router;
