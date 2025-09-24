import React from 'react';

const faqs = [
    {
        question: "How do I reset my password?",
        answer: "You can reset your password by visiting the company portal's login page and clicking the 'Forgot Password' link. You will receive an email with instructions."
    },
    {
        question: "How do I request access to a shared drive?",
        answer: "To request access, please create a new 'Service Request' incident and specify the full path of the shared drive you need access to."
    },
    {
        question: "My computer is running slow. What can I do?",
        answer: "A simple restart often resolves performance issues. Please try restarting your computer. If the problem persists, please create an incident and our support team will investigate."
    }
];

export const FAQContent: React.FC = () => {
    return (
        <div>
            <p className="font-bold mb-2 text-slate-100">Frequently Asked Questions</p>
            <div className="space-y-3">
                {faqs.map((faq, index) => (
                    <div key={index}>
                        <p className="font-semibold text-sm text-slate-200">{faq.question}</p>
                        <p className="text-sm text-slate-300">{faq.answer}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};