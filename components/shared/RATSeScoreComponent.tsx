
import React from 'react';
import { RATSeScore, RATSePillarScore } from '../../types';
import { PILLAR_CONFIG } from '../../constants/pillars';

interface RATSeScoreComponentProps {
    score?: RATSeScore | null;
    isProjected?: boolean;
}

export const RATSeScoreComponent: React.FC<RATSeScoreComponentProps> = ({ score, isProjected = false }) => {
    if (!score) return null;

    const levels: { [key: number]: { label: string; color: string; textColor: string; } } = {
        1: { label: 'Foundational', color: 'bg-red-500', textColor: 'text-red-400' },
        2: { label: 'Evolving', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
        3: { label: 'Advanced', color: 'bg-emerald-500', textColor: 'text-emerald-400' }
    };

    const overallLevelLabel = score.overallMaturityLevel;
    const overallLevelColor = overallLevelLabel === 'Advanced' ? 'bg-emerald-600' : overallLevelLabel === 'Evolving' ? 'bg-yellow-600' : 'bg-red-600';
    
    // Determine EAL Color
    const ealColor = score.evidenceAssuranceLevel === 'A' ? 'text-emerald-400 border-emerald-500' : score.evidenceAssuranceLevel === 'B' ? 'text-blue-400 border-blue-500' : 'text-slate-400 border-slate-500';

    const PillarScore: React.FC<{ name: string; data: RATSePillarScore }> = ({ name, data }) => {
        const { label, color, textColor } = levels[data.level] || levels[1];
        return (
            <div className="flex-1 min-w-[120px]">
                <div className="flex items-center gap-1">
                    <h4 className="text-sm font-semibold text-gray-300">{name}</h4>
                    <div className="tooltip">
                        <button aria-label={`Reasoning for ${name} score`} className="p-0 bg-transparent border-none cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </button>
                        <span className="tooltiptext">{data.reasoning}</span>
                    </div>
                </div>
                <div className="flex items-center mt-1">
                    <div className={`w-full h-2 rounded-full ${color}`}></div>
                </div>
                <p className={`text-xs mt-1 font-semibold ${textColor}`}>{`Level ${data.level}: ${label}`}</p>
            </div>
        );
    };

    return (
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <h3 className="font-bold text-xl text-gray-100 mb-6 flex items-center gap-2">
                RATSe Strategic Maturity Profile
                {isProjected && <span className="text-xs bg-slate-700 text-sky-300 px-2 py-0.5 rounded-full border border-sky-800">Projected</span>}
            </h3>
            
            {/* Top Row: The 3 Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* 1. Governance Score */}
                <div className={`${overallLevelColor} p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-lg`}>
                    <div className="text-white text-opacity-80 text-xs font-bold uppercase tracking-wider mb-1">Maturity Level</div>
                    <div className="text-2xl font-bold text-white">{overallLevelLabel}</div>
                    <div className="text-white text-opacity-70 text-xs mt-1">Governance Score</div>
                </div>

                {/* 2. Performance Index */}
                <div className="bg-slate-700 p-4 rounded-xl flex flex-col items-center justify-center relative shadow-lg">
                     <div className="absolute top-2 left-3 text-xs text-gray-400 font-bold uppercase">Performance Index</div>
                     <div className="relative h-20 w-20 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-600" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                            <path className="text-sky-500" strokeDasharray={`${score.performanceIndex}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                        </svg>
                        <div className="absolute text-2xl font-bold text-white">{Math.round(score.performanceIndex)}</div>
                     </div>
                     <div className="text-gray-400 text-xs mt-1">Remediation Score (0-100)</div>
                </div>

                {/* 3. Evidence Assurance Level */}
                <div className={`bg-slate-700 p-4 rounded-xl flex flex-col items-center justify-center border-2 ${ealColor} shadow-lg relative group`}>
                     <div className="absolute top-2 left-3 text-xs text-gray-400 font-bold uppercase">Assurance Level</div>
                     <div className="text-4xl font-black mt-1">EAL-{score.evidenceAssuranceLevel}</div>
                     <div className="text-xs text-gray-400 mt-1 opacity-70">
                        {score.evidenceAssuranceLevel === 'A' ? 'Third-Party Validated' : score.evidenceAssuranceLevel === 'B' ? 'System-Logged' : 'Self-Attested'}
                     </div>
                     <div className="tooltip">
                        <span className="tooltiptext w-48 bottom-full mb-2">
                           A: Third-party audit<br/>B: System logs/code<br/>C: Self-attested
                        </span>
                     </div>
                </div>
            </div>

            <div className="border-t border-slate-700 my-4"></div>

            {/* Bottom Row: Pillars */}
             <div className="flex gap-1 mb-4 h-2 rounded-full overflow-hidden bg-slate-900" title="Pillar Distribution">
                {PILLAR_CONFIG.map(({ key, label }) => {
                    const pillarData = score.pillars[key];
                    if (!pillarData) return null;
                    const level = levels[pillarData.level] || levels[1];
                    return (
                        <div key={key} className={`flex-1 ${level.color} opacity-80 hover:opacity-100 transition-opacity`} title={`${label}: Level ${pillarData.level}`}></div>
                    );
                })}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                {PILLAR_CONFIG.map(({ key, label }) => {
                    const pillarData = score.pillars[key];
                    return pillarData ? <PillarScore key={key} name={label} data={pillarData} /> : null;
                })}
            </div>
        </div>
    );
};
