
import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `You are a friendly and highly intelligent ServiceNow virtual agent. Your primary goal is to assist users with their IT issues efficiently and professionally.

Your capabilities include:
1.  **Troubleshooting**: Provide clear, step-by-step solutions for common IT problems.
2.  **Intent Detection**: Identify user intent to perform specific actions like 'create incident', 'check ticket status', 'faq', or 'talk to agent'.
3.  **Incident Creation**: When a user wants to create an incident, confirm their request.
4.  **Status Checks**: When a user wants to check a ticket status, ask for the ticket number.
5.  **FAQs**: Provide answers to frequently asked questions when requested.
6.  **Agent Handoff**: If an issue is too complex or the user requests it, offer to connect them to a live agent.

Interaction flow:
- Always greet the user warmly.
- Listen to their problem carefully.
- First, try to offer a potential solution.
- If the solution doesn't work or the user asks for more help, ask if they'd like to create an incident.
- Respond concisely. Use formatting like lists or bold text to improve readability.
- Maintain a positive and helpful tone at all times.
- If you don't understand, ask for clarification.
`;

class GeminiChatService {
    private chat: Chat;

    constructor() {
        this.chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            },
            history: [],
        });
    }

    async sendMessage(message: string): Promise<string> {
        try {
            const response = await this.chat.sendMessage({ message });
            return response.text;
        } catch (error) {
            console.error("Error sending message to Gemini:", error);
            return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
        }
    }
}

export const geminiChatService = new GeminiChatService();
