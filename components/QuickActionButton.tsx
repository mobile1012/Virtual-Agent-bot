import React from 'react';

interface QuickActionButtonProps {
    text: string;
    onClick: () => void;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({ text, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="w-full text-left px-3 py-2 text-sm text-indigo-400 font-semibold bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
            {text}
        </button>
    );
};

export default QuickActionButton;