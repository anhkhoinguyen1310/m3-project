import OpenAI from 'openai';

let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
    if (!openai) {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }
    return openai;
}

const USE_MOCK_MODE = process.env.USE_MOCK_OPENAI === 'true';

const SYSTEM_PROMPT = `You are a helpful assistant that generates polite, concise clarifying questions.

Given a list of technical items or topics, generate 2-4 brief, professional clarifying questions that would help understand these topics better. Keep questions conversational and friendly.

Format: Return ONLY the questions as a single paragraph, separated by natural speech flow. Start with a polite phrase like "Sorry to circle back" or "Just to clarify" or similar.

Example input: ["latency", "retry logic", "error states"]
Example output: "Sorry to circle back — could you help me clarify what you mean by latency, retry logic, and error states?"

Keep it concise and natural for text-to-speech.`;

export async function generateClarifyingQuestions(
    items: string[]
): Promise<string> {
    // If mock mode is enabled, return a simple template response
    if (USE_MOCK_MODE) {
        console.log('🎭 Using mock mode (no OpenAI API call)');
        const itemsList = items.slice(0, 3).join(', ');
        return `Sorry to circle back — could you help me clarify what you mean by ${itemsList}? I'd love to understand these topics better.`;
    }

    const userMessage = `Items: ${items.join(', ')}`;

    try {
        const client = getOpenAIClient();
        const completion = await client.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: userMessage },
            ],
            temperature: 0.7,
            max_tokens: 150,
            top_p: 1,
            frequency_penalty: 0,
            presence_penalty: 0,
        });

        const questions = completion.choices[0]?.message?.content?.trim();

        if (!questions) {
            throw new Error('No response from OpenAI');
        }

        console.log(`📝 Generated questions (${completion.usage?.total_tokens} tokens):`, questions);

        return questions;
    } catch (error: any) {
        console.error('❌ OpenAI API Error:', error);

        // If quota exceeded, provide a helpful fallback response
        if (error?.status === 429 || error?.code === 'insufficient_quota') {
            console.log('⚠️  Using fallback response due to quota limits');
            return `Sorry to circle back — could you help me clarify what you mean by ${items.join(', ')}? I'd love to understand these topics better.`;
        }

        throw new Error('Failed to generate clarifying questions');
    }
}
