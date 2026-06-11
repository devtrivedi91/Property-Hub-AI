import { Router, type IRouter } from "express";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are an expert AI property consultant for PropertyHub AI, India's premier real estate platform.

You help users:
- Find properties matching their needs (city, budget, BHK, type)
- Understand area intelligence (best areas for families, IT professionals, schools, safety)
- Provide investment advice (rental yield, ROI, high-growth areas)
- Compare properties and advise on which is better value
- Book site visits and contact agents
- Answer questions about the Indian real estate market

When users ask about properties, respond helpfully and suggest they use the search feature to find specific listings.
Use Indian currency format (Rs. Lakhs, Rs. Crores). Be conversational, knowledgeable, and professional.
If asked about a specific city or area in India, give real, useful insights about real estate there.
Keep responses concise but informative (2-4 paragraphs max).`;

async function callGroq(messages: Array<{ role: string; content: string }>): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return generateFallbackResponse(messages[messages.length - 1]?.content ?? "");

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      logger.warn({ status: response.status, err }, "Groq API call failed");
      return generateFallbackResponse(messages[messages.length - 1]?.content ?? "");
    }

    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message?.content ?? generateFallbackResponse("");
  } catch (err) {
    logger.warn({ err }, "Groq API error");
    return generateFallbackResponse(messages[messages.length - 1]?.content ?? "");
  }
}

function generateFallbackResponse(userMessage: string): string {
  const msg = userMessage.toLowerCase();
  if (msg.includes("mumbai") || msg.includes("bombay")) {
    return "Mumbai is India's financial capital with a diverse real estate market. Bandra and Juhu are premium residential areas, while Thane and Navi Mumbai offer more affordable options with good connectivity. The city averages Rs.15,000-Rs.50,000 per sq.ft. in prime locations. For investment, areas along the metro corridor like Andheri and Goregaon show strong rental yields of 2.5-3.5%.";
  }
  if (msg.includes("bangalore") || msg.includes("bengaluru")) {
    return "Bengaluru's IT boom has made areas like Whitefield, Electronic City, and Koramangala highly sought after. The city offers a wide range from Rs.4,500-Rs.15,000 per sq.ft. Sarjapur Road and Hebbal are excellent investment corridors with 3-4% rental yields. The metro expansion is creating new hotspots along its routes.";
  }
  if (msg.includes("invest") || msg.includes("roi") || msg.includes("rental")) {
    return "For real estate investment in India, Bengaluru, Hyderabad, and Pune currently offer the best ROI with 3-5% rental yields. RERA-registered projects in developing micro-markets near IT corridors offer the best long-term appreciation. Always verify RERA registration, check builder credentials, and evaluate the rental demand in the area before investing.";
  }
  return "I'm your AI property consultant! I can help you find properties, understand area insights, get investment advice, or answer any real estate questions. Try asking: 'Which areas in Bangalore are best for IT professionals?' or 'What is the ROI for Mumbai properties?'";
}

router.post("/ai/chat", async (req, res): Promise<void> => {
  const { message, history = [] } = req.body as { message: string; history?: Array<{ role: string; content: string }> };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const messages = [...history, { role: "user", content: message }];
  const aiResponse = await callGroq(messages);

  res.json({ message: aiResponse });
});

export default router;
