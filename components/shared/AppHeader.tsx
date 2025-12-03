
import React, { useState } from 'react';
import { InfoModal } from './InfoModal';

interface AppHeaderProps {
    title: string;
    ratsPowered?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ title, ratsPowered = false }) => {
    const [showInfoModal, setShowInfoModal] = useState(false);
    return (
        <>
            <div className="px-4 py-3 md:px-6 md:py-4 border-b border-slate-700 text-center shrink-0">
                <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
                    <h1 className="text-xl md:text-2xl font-bold text-gray-100">{title}</h1>
                    {ratsPowered && (
                        <span className="text-[10px] md:text-xs font-semibold text-emerald-300 bg-slate-700 px-2 py-1 rounded-md whitespace-nowrap">Powered by RATSe</span>
                    )}
                    <button onClick={() => setShowInfoModal(true)} className="text-yellow-400 hover:text-yellow-300 ml-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </button>
                </div>
            </div>
            {showInfoModal && <InfoModal onClose={() => setShowInfoModal(false)} />}
        </>
    );
};
