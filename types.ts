import React from 'react';

export enum MessageSender {
    User = 'user',
    Bot = 'bot',
    System = 'system',
}

export interface Message {
    id: string;
    text: string | React.ReactNode;
    sender: MessageSender;
}

export interface Incident {
    id: string;
    description: string;
    status: string;
    resolution: string;
}
