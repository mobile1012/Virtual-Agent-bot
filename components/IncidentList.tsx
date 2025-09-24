import React from 'react';
import { Incident } from '../types';

interface IncidentListProps {
    incidents: Incident[];
    onViewResolution: (incident: Incident) => void;
}

const IncidentList: React.FC<IncidentListProps> = ({ incidents, onViewResolution }) => {
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'in progress':
                return 'bg-blue-900/50 text-blue-300';
            case 'new':
                return 'bg-emerald-900/50 text-emerald-300';
            case 'on hold':
                return 'bg-yellow-900/50 text-yellow-300';
            case 'resolved':
            case 'closed':
                return 'bg-slate-700 text-slate-300';
            default:
                return 'bg-slate-700 text-slate-300';
        }
    };

    return (
        <div>
            <p className="font-bold mb-2 text-slate-200">Your Recent Incidents</p>
            <div className="space-y-3">
                {incidents.length > 0 ? (
                    incidents.map((incident) => (
                        <div key={incident.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-sm text-slate-200">{incident.id}</p>
                                    <p className="text-sm text-slate-400">{incident.description}</p>
                                </div>
                                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusColor(incident.status)}`}>
                                    {incident.status}
                                </span>
                            </div>
                            <button
                                onClick={() => onViewResolution(incident)}
                                className="mt-2 text-xs font-semibold text-indigo-400 hover:underline focus:outline-none"
                            >
                                View Suggested Resolution
                            </button>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-slate-400">You have no recent incidents.</p>
                )}
            </div>
        </div>
    );
};

export default IncidentList;