// api/openai.js

/**
 * Sends a message array to the OpenAI chat completion endpoint and returns the assistant's reply.
 * @param {Array<{role: string, content: string}>} messages - Conversation so far.
 * @returns {Promise<{role: string, content: string}>}
 */
export async function sendChatMessage(messages) {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey) {
    // No API key set (development fallback)
    return {
      role: 'assistant',
      content: 'OpenAI API is not configured... Please check the .env file and restart your project.',
    };
  }
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages,
      }),
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message;
    if (reply) return reply;
    return {
      role: 'assistant',
      content: data.error?.message || 'No response received from OpenAI.',
    };
  } catch (error) {
    console.error('Error calling OpenAI API', error);
    return {
      role: 'assistant',
      content: 'An error occurred while contacting OpenAI. Please try again later.',
    };
  }
}
