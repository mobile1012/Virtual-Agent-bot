
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { Incident } from '../types';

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
- Maintain a positive and helpful tone at all times.
- If you don't understand, ask for clarification.

Response Formatting Rules:
- **Clarity is key.** Break down complex information into smaller, well-aligned paragraphs.
- **Use lists:** For steps, instructions, or multiple points, ALWAYS use numbered or bulleted lists. Do not present steps in a single paragraph.
- **Use bold text:** Emphasize important keywords, ticket numbers, or actions to draw the user's attention.
- **Structure your answers:** Start with a clear statement, provide the details in a structured format, and end with a concluding question or statement.
- **Example of good formatting for a solution:**
  "I see you're having trouble with the VPN. Let's try these steps:
  1.  **Open** the Cisco AnyConnect application.
  2.  **Verify** you are on the 'Company-VPN' profile.
  3.  **Re-enter** your password carefully.

  If that doesn't work, let me know, and we can create an incident for you."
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

export const findSimilarIncident = async (
    userQuery: string,
    incidents: Incident[]
): Promise<string | null> => {
    try {
        if (incidents.length === 0) {
            return null;
        }

        const model = 'gemini-2.5-flash';

        const incidentList = incidents
            .map(inc => `ID: ${inc.id}, Description: ${inc.description}`)
            .join('\n');
        
        const prompt = `User Query: "${userQuery}"\n\nPast Incidents:\n${incidentList}`;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                systemInstruction: `You are an expert IT support system. Your task is to analyze a user's problem and find the most relevant past incident from a provided list. Respond with a JSON object containing the ID of the most similar incident. If no incident is a strong match, the ID should be the string 'null'. The JSON object must follow this schema: { "similar_incident_id": "string" }`,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        similar_incident_id: {
                            type: Type.STRING,
                            description: "The ID of the most relevant past incident, or the string 'null' if none are a good match."
                        }
                    }
                }
            }
        });

        const jsonString = response.text;
        const result = JSON.parse(jsonString);

        if (result.similar_incident_id && result.similar_incident_id !== 'null') {
            return result.similar_incident_id;
        }

        return null;

    } catch (error) {
        console.error("Error finding similar incident:", error);
        return null; // Fail gracefully
    }
};
