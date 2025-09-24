import React, { useState } from 'react';

interface TicketStatusFormProps {
    onSubmit: (ticketNumber: string) => void;
}

const TicketStatusForm: React.FC<TicketStatusFormProps> = ({ onSubmit }) => {
    const [ticketNumber, setTicketNumber] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (ticketNumber.trim()) {
            setSubmitted(true);
            onSubmit(ticketNumber.trim().toUpperCase());
        }
    };

    if (submitted) {
        return <p className="text-sm text-slate-400 italic">Checking status for {ticketNumber.toUpperCase()}...</p>;
    }

    return (
        <div className="p-1">
            <p className="font-semibold mb-2 text-slate-200">Check Ticket Status</p>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label htmlFor="ticketNumber" className="block text-xs font-medium text-slate-400 mb-1">
                        Please enter your ticket number (e.g., INC1234567)
                    </label>
                    <input
                        type="text"
                        id="ticketNumber"
                        value={ticketNumber}
                        onChange={(e) => setTicketNumber(e.target.value)}
                        className="w-full p-2 text-sm bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900"
                >
                    Check Status
                </button>
            </form>
        </div>
    );
};

export default TicketStatusForm;