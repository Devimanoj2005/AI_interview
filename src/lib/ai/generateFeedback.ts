import { OpenAI } from 'openai';
import { ITranscript } from '../../models/Transcript';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateFeedback(transcripts: ITranscript[]) {
  try {
    const formattedTranscript = transcripts
      .map((t) => `${t.speaker}: ${t.message}`)
      .join('\n');

    const prompt = `
      You are an expert technical interviewer evaluating a candidate's performance based on the following interview transcript.
      
      Transcript:
      ${formattedTranscript}
      
      Evaluate the candidate and return ONLY a valid JSON object matching this exact structure:
      {
        "overallScore": number (0-100),
        "technicalScore": number (0-100),
        "communicationScore": number (0-100),
        "confidenceScore": number (0-100),
        "problemSolvingScore": number (0-100),
        "clarityScore": number (0-100),
        "depthScore": number (0-100),
        "strengths": ["array of at least 3 strength strings"],
        "weaknesses": ["array of at least 3 area for improvement strings"],
        "suggestions": ["array of at least 3 actionable suggestions"],
        "recommendedTopics": ["array of at least 3 recommended topics/technologies to study"]
      }
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error('No content returned from OpenAI');

    const feedback = JSON.parse(content);
    return feedback;
  } catch (error) {
    console.error('Error generating feedback:', error);
    throw error;
  }
}
