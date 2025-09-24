import React from 'react';
import { Message, MessageSender } from '../types';

interface MessageBubbleProps {
    message: Message;
}

const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-slate-300 font-bold text-sm flex-shrink-0">
        YOU
    </div>
);

const BotIcon = () => (
    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0012 11z" clipRule="evenodd" />
        </svg>
    </div>
);

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.sender === MessageSender.User;
    const isBot = message.sender === MessageSender.Bot;
    const isSystem = message.sender === MessageSender.System;

    if (isSystem) {
        return (
            <div className="text-center my-2">
                <p className="text-xs text-slate-400 bg-slate-800 rounded-full px-3 py-1 inline-block">{message.text}</p>
            </div>
        );
    }

    const bubbleClasses = isUser
        ? 'bg-indigo-600 text-white'
        : 'bg-slate-700 text-slate-200 border border-slate-600';

    const alignmentClasses = isUser
        ? 'flex-row-reverse'
        : 'flex-row';

    return (
        <div className={`flex items-start gap-3 ${alignmentClasses} animate-fade-in-up`}>
            {isBot ? <BotIcon /> : <div className="w-8 flex-shrink-0"></div>}
            <div className={`rounded-xl p-3 max-w-sm shadow-sm ${bubbleClasses}`}>
                <div className={`text-sm prose prose-sm max-w-none ${!isUser && 'prose-invert'}`}>{message.text}</div>
            </div>
        </div>
    );
};

// Add keyframes for animation in a style tag for simplicity since we can't use a separate CSS file.
const AnimationStyles = () => (
    <style>{`
        @keyframes fade-in-up {
            from {
                opacity: 0;
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.3s ease-out;
        }
    `}</style>
);

const MessageBubbleWithAnimation: React.FC<MessageBubbleProps> = (props) => (
    <>
        <AnimationStyles />
        <MessageBubble {...props} />
    </>
);


export default MessageBubbleWithAnimation;