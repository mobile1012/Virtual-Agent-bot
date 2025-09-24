
import React, { useState, useEffect, useRef } from 'react';
import { Message, MessageSender, Incident } from '../types';
import { geminiChatService, findSimilarIncident } from '../services/geminiService';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import QuickActionButton from './QuickActionButton';
import CreateIncidentForm from './CreateIncidentForm';
import TicketStatusForm from './TicketStatusForm';
import { FAQContent } from './FaqContent';
import IncidentList from './IncidentList';

interface ChatWindowProps {
    closeChat: () => void;
}

const ServiceNowIcon = () => (
    <svg className="w-8 h-8 text-indigo-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor"/>
        <path d="M12.5 15.5V8.5C12.5 7.95 12.05 7.5 11.5 7.5C10.95 7.5 10.5 7.95 10.5 8.5V15.5C10.5 16.05 10.95 16.5 11.5 16.5C12.05 16.5 12.5 16.05 12.5 15.5Z" fill="currentColor"/>
        <path d="M15.5 12.5H8.5C7.95 12.5 7.5 12.05 7.5 11.5C7.5 10.95 7.95 10.5 8.5 10.5H15.5C16.05 10.5 16.5 10.95 16.5 11.5C16.5 12.05 16.05 12.5 15.5 12.5Z" fill="currentColor"/>
    </svg>
);


const ChatWindow: React.FC<ChatWindowProps> = ({ closeChat }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    const dummyIncidents: Incident[] = [
        { id: 'INC1234567', description: 'Cannot connect to VPN', status: 'In Progress', resolution: '1. Open Cisco AnyConnect.\n2. Ensure you are on the correct group profile (e.g., "Company-VPN").\n3. Re-enter your credentials carefully and try connecting again.\n4. If it still fails, restart your computer and try once more.' },
        { id: 'INC8901234', description: 'Printer not working in Building B', status: 'New', resolution: '1. Check if the printer is powered on and the screen is active.\n2. Ensure there are no error messages on the printer display.\n3. Make sure you are connected to the corporate Wi-Fi.\n4. Try restarting the printer by unplugging it for 30 seconds.' },
        { id: 'INC5678901', description: 'Outlook client is crashing on startup', status: 'On Hold', resolution: 'This is a known issue we are tracking with Microsoft. A vendor patch is expected next week. As a workaround, please use the Outlook Web App (outlook.office.com) in your browser.' }
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    useEffect(() => {
        const initialBotMessage: Message = {
            id: 'initial-0',
            sender: MessageSender.Bot,
            text: (
                <div>
                    <p className="font-semibold">Welcome to the ServiceNow Virtual Agent!</p>
                    <p className="mt-2">I'm here to help you with your IT needs. How can I assist you today?</p>
                    <div className="mt-3 flex flex-col space-y-2">
                        <QuickActionButton text="Create Incident" onClick={() => handleQuickAction("Create a new incident")} />
                        <QuickActionButton text="Check Ticket Status" onClick={() => handleQuickAction("Check ticket status")} />
                        <QuickActionButton text="View My Incidents" onClick={() => handleQuickAction("View my incidents")} />
                        <QuickActionButton text="View FAQs" onClick={() => handleQuickAction("Show me the FAQs")} />
                        <QuickActionButton text="Talk to an Agent" onClick={() => handleQuickAction("I need to talk to a live agent")} />
                    </div>
                </div>
            )
        };
        setMessages([initialBotMessage]);
    }, []);

    const addMessage = (text: string | React.ReactNode, sender: MessageSender) => {
        const newMessage: Message = {
            id: `msg-${Date.now()}-${Math.random()}`,
            text,
            sender,
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const handleSendMessage = async (userInput: string) => {
        if (!userInput.trim()) return;

        addMessage(userInput, MessageSender.User);
        setIsLoading(true);

        const lowerCaseInput = userInput.toLowerCase();

        // Handle specific quick-action responses first
        if (lowerCaseInput === "yes, that solved it.") {
            addMessage("Great! I'm glad I could help. Please let me know if you need anything else.", MessageSender.Bot);
            setIsLoading(false);
            return;
        }

        // Simple keyword-based intent detection for special UI
        if (lowerCaseInput.includes('my incidents') || lowerCaseInput.includes('view incidents')) {
             addMessage(<IncidentList incidents={dummyIncidents} onViewResolution={handleViewResolution} />, MessageSender.Bot);
        } else if (lowerCaseInput.includes('create') && lowerCaseInput.includes('incident')) {
             addMessage(<CreateIncidentForm onSubmit={handleIncidentCreation} />, MessageSender.Bot);
        } else if (lowerCaseInput.includes('status')) {
            addMessage(<TicketStatusForm onSubmit={handleTicketStatusCheck} />, MessageSender.Bot);
        } else if (lowerCaseInput.includes('faq')) {
             addMessage(<FAQContent />, MessageSender.Bot);
        } else if (lowerCaseInput.includes('agent')) {
            addMessage("Connecting you to a live agent. Please wait a moment...", MessageSender.Bot);
            setTimeout(() => {
                 addMessage("A live agent will be with you shortly. Please describe your issue in detail for them.", MessageSender.System);
            }, 2000);
        } else {
            // If no special UI is triggered, try to find a similar incident or use general chat.
            const similarIncidentId = await findSimilarIncident(userInput, dummyIncidents);
            const similarIncident = dummyIncidents.find(inc => inc.id === similarIncidentId);

            if (similarIncident) {
                // Found a similar past incident. Suggest the resolution.
                const handleRejection = async () => {
                    // This is called when user clicks "No, I still need help."
                    addMessage("No, I still need help.", MessageSender.User);
                    setIsLoading(true);
                    addMessage("I see. In that case, let me try to find another solution for you.", MessageSender.Bot);
                    // Fallback to the general model with the original user query
                    const botResponse = await geminiChatService.sendMessage(userInput);
                    addMessage(botResponse, MessageSender.Bot);
                    setIsLoading(false);
                };

                const suggestionText = (
                    <div>
                        <p>This sounds similar to a past issue. Here is a resolution that may help:</p>
                        <div className="mt-2 p-3 bg-slate-800 rounded-lg border border-slate-700">
                            <p className="font-semibold text-sm text-slate-200">{similarIncident.id}: {similarIncident.description}</p>
                            <p className="mt-2 text-sm text-slate-300 font-semibold">Suggested Resolution:</p>
                            <div className="whitespace-pre-wrap text-sm mt-1 text-slate-300">{similarIncident.resolution}</div>
                        </div>
                        <p className="mt-3 font-semibold">Did this solve your issue?</p>
                        <div className="mt-2 flex flex-col space-y-2">
                            <QuickActionButton text="Yes, it's resolved!" onClick={() => handleQuickAction("Yes, that solved it.")} />
                            <QuickActionButton text="No, I still need help." onClick={handleRejection} />
                        </div>
                    </div>
                );
                addMessage(suggestionText, MessageSender.Bot);

            } else {
                // If no similar incident is found, proceed with general chat.
                const botResponse = await geminiChatService.sendMessage(userInput);
                addMessage(botResponse, MessageSender.Bot);
            }
        }

        setIsLoading(false);
    };

    const handleQuickAction = (text: string) => {
        handleSendMessage(text);
    };
    
    const handleIncidentCreation = (details: { shortDescription: string; urgency: string }) => {
        const incidentNumber = `INC${Math.floor(1000000 + Math.random() * 9000000)}`;
        const confirmationText = (
          <div>
            <p className="font-semibold text-slate-100">Thank you!</p>
            <p>I've created incident <strong>{incidentNumber}</strong> for you with the following details:</p>
            <ul className="list-disc list-inside mt-2 text-sm text-slate-300">
                <li><strong>Description:</strong> {details.shortDescription}</li>
                <li><strong>Urgency:</strong> {details.urgency}</li>
            </ul>
            <p className="mt-2">A technician will review your request and be in touch shortly. You can check the status of this ticket anytime.</p>
          </div>
        );
        addMessage(confirmationText, MessageSender.Bot);
    };
    
    const handleTicketStatusCheck = (ticketNumber: string) => {
        // Simulated response
        const statuses = ['New', 'In Progress', 'On Hold', 'Resolved', 'Closed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const responseText = (
            <div>
                <p className="font-semibold text-slate-100">Status for ticket {ticketNumber}:</p>
                <p>The current status is: <strong>{randomStatus}</strong>.</p>
                <p className="text-xs mt-2 text-slate-400">Last updated: {new Date().toLocaleDateString()}</p>
            </div>
        );
        addMessage(responseText, MessageSender.Bot);
    };
    
    const handleViewResolution = (incident: Incident) => {
        const resolutionText = (
          <div>
            <p className="font-semibold text-slate-100">Resolution Steps for {incident.id}:</p>
            <div className="whitespace-pre-wrap text-sm mt-1 p-2 bg-slate-800 rounded text-slate-300">{incident.resolution}</div>
          </div>
        );
        addMessage(resolutionText, MessageSender.Bot);
    };


    return (
        <div className="w-[400px] h-[600px] bg-slate-900/80 backdrop-blur-md rounded-xl shadow-2xl flex flex-col overflow-hidden border border-slate-700">
            <header className="bg-slate-800/50 border-b border-slate-700 p-4 flex items-center justify-between shadow-sm flex-shrink-0">
                <div className="flex items-center space-x-3">
                    <ServiceNowIcon />
                    <div>
                        <h1 className="text-lg font-bold text-slate-100">Virtual Agent</h1>
                        <p className="text-sm text-emerald-400 font-semibold flex items-center">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full mr-1.5"></span>
                            Online
                        </p>
                    </div>
                </div>
                <button onClick={closeChat} className="text-slate-400 hover:text-slate-100 text-2xl font-bold">&times;</button>
            </header>

            <main className="flex-1 p-4 overflow-y-auto space-y-4" >
                 <div className="space-y-4">
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 max-w-sm">
                                <div className="flex items-center justify-center space-x-1">
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                </div>
                            </div>
                        </div>
                    )}
                 </div>
                <div ref={messagesEndRef} />
            </main>

            <footer className="p-2 border-t border-slate-700 bg-slate-800/50">
                <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
            </footer>
        </div>
    );
};

export default ChatWindow;
