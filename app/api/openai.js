// api/openai.js
// Contains a helper function to call the OpenAI chat completion API.
// This is used by the ChatScreen component. The function accepts an
// array of messages and returns the assistant's reply. For now the
// API key is pulled from an environment variable. You must provide
// your own OpenAI API key in an `.env` file or via Expo config.

export async function sendChatMessage(messages) {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey) {
    // Fallback behaviour if no API key is configured. In production
    // you should not return a generic response but instead handle
    // gracefully. For now we return a canned response.
    return {
      role: 'assistant',
      content: 'Our AI assistant is not configured yet. Please check back later.',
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
    return reply;
  } catch (error) {
    console.error('Error calling OpenAI API', error);
    return {
      role: 'assistant',
      content: 'An error occurred while fetching a response. Please try again later.',
    };
  }
}
