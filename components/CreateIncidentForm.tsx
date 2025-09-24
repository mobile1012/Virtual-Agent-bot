import React, { useState } from 'react';

interface CreateIncidentFormProps {
    onSubmit: (details: { shortDescription: string; urgency: string }) => void;
}

const CreateIncidentForm: React.FC<CreateIncidentFormProps> = ({ onSubmit }) => {
    const [shortDescription, setShortDescription] = useState('');
    const [urgency, setUrgency] = useState('3 - Medium');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (shortDescription.trim()) {
            setSubmitted(true);
            onSubmit({ shortDescription, urgency });
        }
    };

    if (submitted) {
        return <p className="text-sm text-slate-400 italic">Creating incident...</p>;
    }

    return (
        <div className="p-1">
            <p className="font-semibold mb-2 text-slate-200">Create a New Incident</p>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label htmlFor="shortDescription" className="block text-xs font-medium text-slate-400 mb-1">
                        Short description of the issue
                    </label>
                    <textarea
                        id="shortDescription"
                        value={shortDescription}
                        onChange={(e) => setShortDescription(e.target.value)}
                        className="w-full p-2 text-sm bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        rows={2}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="urgency" className="block text-xs font-medium text-slate-400 mb-1">
                        Urgency
                    </label>
                    <select
                        id="urgency"
                        value={urgency}
                        onChange={(e) => setUrgency(e.target.value)}
                        className="w-full p-2 text-sm bg-slate-800 text-slate-200 border border-slate-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option>1 - High</option>
                        <option>2 - Medium</option>
                        <option>3 - Low</option>
                    </select>
                </div>
                <button
                    type="submit"
                    className="w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900"
                >
                    Submit Incident
                </button>
            </form>
        </div>
    );
};

export default CreateIncidentForm;