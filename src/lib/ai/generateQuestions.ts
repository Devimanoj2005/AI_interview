import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateQuestions(
  role: string,
  level: string,
  techStack: string[],
  numberOfQuestions: number
) {
  try {
    const prompt = `
      You are an expert technical interviewer. Create a technical interview for a ${level} ${role}.
      The candidate's tech stack includes: ${techStack.join(', ')}.
      
      Generate exactly ${numberOfQuestions} interview questions.
      The questions should be a mix of conceptual, practical, and problem-solving questions appropriate for their level.
      
      Return the output ONLY as a valid JSON array of strings, where each string is a question.
      Example format:
      [
        "What is the difference between interfaces and types in TypeScript?",
        "Explain how the Virtual DOM works in React."
      ]
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' }, // We'll wrap in an object to ensure JSON
    });

    // To ensure strict JSON array return since response_format: 'json_object' requires an object:
    const betterPrompt = `
      You are an expert technical interviewer. Create a technical interview for a ${level} ${role}.
      The candidate's tech stack includes: ${techStack.join(', ')}.
      
      Generate exactly ${numberOfQuestions} interview questions.
      
      Return ONLY a JSON object with a single key "questions" containing an array of strings.
      Example:
      {
        "questions": [
          "What is the difference between interfaces and types in TypeScript?",
          "Explain how the Virtual DOM works in React."
        ]
      }
    `;

    const betterResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: betterPrompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const content = betterResponse.choices[0].message.content;
    if (!content) throw new Error('No content returned from OpenAI');

    const parsed = JSON.parse(content);
    return parsed.questions || [];
  } catch (error) {
    console.error('Error generating questions:', error);
    throw error;
  }
}
