const AI_TOKEN = import.meta.env.VITE_AI_TOKEN;
const API_URL = 'https://router.huggingface.co/v1/chat/completions';
const MODEL = 'deepseek-ai/DeepSeek-V4-Pro:novita';

/**
 * Build the system prompt with current dashboard data context.
 */
function buildSystemPrompt(dashboardData) {
  const { issPosition, locationName, astronauts, articles, issSpeed } = dashboardData;

  let context = `You are an AI assistant for the "Orbital Command" space intelligence dashboard. You must ONLY answer questions using the currently loaded dashboard data provided below. If the user asks anything outside of this data, respond exactly with: "I can only answer questions related to the ISS dashboard and currently loaded news data."\n\n`;

  context += `=== CURRENT DASHBOARD DATA ===\n\n`;

  // ISS Data
  if (issPosition) {
    context += `ISS CURRENT POSITION:\n`;
    context += `- Latitude: ${issPosition.latitude}\n`;
    context += `- Longitude: ${issPosition.longitude}\n`;
    if (locationName) {
      context += `- Location: ${locationName.display || locationName}\n`;
    }
    context += `\n`;
  }

  // Speed
  if (issSpeed && issSpeed.length > 0) {
    const latestSpeed = issSpeed[issSpeed.length - 1];
    context += `ISS SPEED: ${Math.round(latestSpeed.speed)} km/h\n\n`;
  }

  // Astronauts
  if (astronauts && astronauts.length > 0) {
    context += `PEOPLE IN SPACE (${astronauts.length} total):\n`;
    astronauts.forEach((a) => {
      context += `- ${a.name} aboard ${a.craft}\n`;
    });
    context += `\n`;
  }

  // News
  if (articles && articles.length > 0) {
    context += `LATEST NEWS ARTICLES:\n`;
    articles.forEach((article, i) => {
      context += `${i + 1}. "${article.title}" — ${article.source} (${article.publishedAt?.split('T')[0] || 'Unknown date'})\n`;
      if (article.description) {
        context += `   Summary: ${article.description}\n`;
      }
    });
    context += `\n`;
  }

  context += `=== END OF DASHBOARD DATA ===\n`;
  context += `\nAnswer the user's question using ONLY the data above. Be concise, helpful, and friendly. If you reference news, mention the source and title.`;

  return context;
}

/**
 * Send a message to the AI chatbot.
 */
export async function sendChatMessage(userMessage, dashboardData, chatHistory = []) {
  if (!AI_TOKEN || AI_TOKEN === 'your_huggingface_token') {
    throw new Error('AI token not configured. Please set VITE_AI_TOKEN in your .env file.');
  }

  const systemPrompt = buildSystemPrompt(dashboardData);

  // Build messages array with system context + recent history
  const messages = [
    { role: 'system', content: systemPrompt },
  ];

  // Add last 6 chat messages for context
  const recentHistory = chatHistory.slice(-6);
  recentHistory.forEach((msg) => {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    });
  });

  // Add current user message
  messages.push({ role: 'user', content: userMessage });

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${AI_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      max_tokens: 512,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `AI request failed (${response.status})`);
  }

  const result = await response.json();

  if (result.choices && result.choices.length > 0) {
    return result.choices[0].message.content.trim();
  }

  throw new Error('No response from AI model.');
}
