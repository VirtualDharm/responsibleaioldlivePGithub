
import React from 'react';

export const LoadingDots: React.FC = () => (
    <div className="message self-start bg-slate-700 text-gray-300 rounded-xl rounded-bl-none p-4 shadow-sm">
        <div className="loading-dots flex gap-1 items-center">
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce-dots" style={{ animationDelay: '0s' }}></div>
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce-dots" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce-dots" style={{ animationDelay: '0.4s' }}></div>
        </div>
    </div>
);
