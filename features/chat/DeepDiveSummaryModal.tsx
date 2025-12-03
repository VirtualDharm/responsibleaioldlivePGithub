

import React, { useRef } from 'react';
import { DeepDiveSummary, RATSePillarScore, RATSeScore } from '../../types';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { RadarChart } from '../../components/shared/RadarChart';
import { handleScreenshot } from '../../utils/screenshot';
import { PILLAR_CONFIG } from '../../constants/pillars';
import { RATSeScoreComponent } from '../../components/shared/RATSeScoreComponent';

const PillarStrip: React.FC<{ score: RATSeScore | null }> = ({ score }) => {
    if (!score || !score.pillars) return null;
    const levels: { [key: number]: { label: string; color: string; textColor: string; } } = {
        1: { label: 'Foundational', color: 'bg-red-500', textColor: 'text-red-400' },
        2: { label: 'Evolving', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
        3: { label: 'Advanced', color: 'bg-emerald-500', textColor: 'text-emerald-400' }
    };

    const Pillar: React.FC<{ name: string; data: RATSePillarScore }> = ({ name, data }) => {
        const level = levels[data.level] || levels[1];
        return (
             <div className="flex-1 text-center px-2">
                <div className="flex items-center justify-center gap-1">
                    <h4 className="text-sm font-semibold text-gray-300">{name}</h4>
                    <div className="tooltip">
                         <button aria-label={`Reasoning for ${name} score`} className="p-0 bg-transparent border-none cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                         </button>
                        <span className="tooltiptext">{data.reasoning}</span>
                    </div>
                </div>
                <div className={`w-full h-1.5 rounded-full mt-1.5 ${level.color}`}></div>
                <p className={`text-xs mt-1 font-semibold ${level.textColor}`}>{`Level ${data.level}: ${level.label}`}</p>
            </div>
        );
    };

    return (
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <div className="flex justify-around">
                {PILLAR_CONFIG.map(({ key, label }) => {
                    const pillarData = score.pillars[key];
                    return pillarData ? <Pillar key={key} name={label} data={pillarData} /> : null;
                })}
            </div>
        </div>
    );
};


export const DeepDiveSummaryModal: React.FC<{ summary: DeepDiveSummary | null; onClose: () => void }> = ({ summary, onClose }) => {
    const summaryRef = useRef<HTMLDivElement>(null);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-700">
                <div className="p-6 border-b border-slate-700 flex justify-between items-center"><h2 className="text-xl font-bold text-gray-100 flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>Deep Dive Summary</h2><button onClick={onClose} className="text-gray-400 hover:text-gray-200"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button></div>
                <div className="flex-grow overflow-y-auto p-6 text-gray-300">
                    {summary && (
                         <div className="space-y-4">
                            <div ref={summaryRef} className="space-y-4 bg-slate-800 p-2">
                               <RATSeScoreComponent score={summary.score} />
                               <RadarChart score={summary.score} />
                            </div>
                            <div className="mt-6">{renderMarkdown(summary.report)}</div>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-slate-900 border-t border-slate-700 flex justify-end gap-2">
                    <button 
                        onClick={() => handleScreenshot(summaryRef, 'chat-summary.png')}
                        disabled={!summary}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2 disabled:opacity-50"
                    >
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        Download Image
                    </button>
                    <button 
                        onClick={() => summary && handleDownloadText(summary.report, 'chat-deep-dive-summary.txt')}
                        disabled={!summary}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2 disabled:opacity-50"
                    >
                        <span className="font-bold">TXT</span>
                        Download .txt
                    </button>
                    <button 
                        onClick={() => summary && handleDownload(summary.report, 'chat-deep-dive-summary.md')}
                        disabled={!summary}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2 disabled:opacity-50"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Download .md
                    </button>
                </div>
            </div>
        </div>
    );
};