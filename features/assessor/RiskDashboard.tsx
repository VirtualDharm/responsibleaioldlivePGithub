
import React, { useRef, useState } from 'react';
import { DashboardData } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { RATSeScoreComponent } from '../../components/shared/RATSeScoreComponent';
import { MindMapComponent } from './MindMapComponent';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { RadarChart } from '../../components/shared/RadarChart';
import { handleScreenshot } from '../../utils/screenshot';
import { LoadingDots } from '../../components/shared/LoadingDots';

interface RiskDashboardProps {
    dashboardData: DashboardData;
    onStartOver: () => void;
    onSendToChat: (report: string) => void;
}

const ScenarioSimulationEngine: React.FC<{ report: string }> = ({ report }) => {
    const [scenarioInput, setScenarioInput] = useState('');
    const [scenarioResult, setScenarioResult] = useState('');
    const [isSimulating, setIsSimulating] = useState(false);

    const handleSimulate = async () => {
        if (!scenarioInput.trim()) return;
        setIsSimulating(true);
        setScenarioResult('');
        try {
            const result = await GeminiService.getScenarioAnalysis(report, scenarioInput);
            setScenarioResult(result);
        } catch (error) {
            setScenarioResult(`An error occurred during simulation: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg text-gray-100 mb-2">Scenario Simulation Engine</h3>
            <p className="text-sm text-gray-400 mb-3">Test your plan's resilience. Describe a potential failure scenario to get an AI-powered impact analysis and mitigation plan.</p>
            <textarea
                value={scenarioInput}
                onChange={(e) => setScenarioInput(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-slate-700 text-gray-200 border border-slate-600 p-3 outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                placeholder="e.g., What if our training data is discovered to be biased?"
                disabled={isSimulating}
            />
            <button
                onClick={handleSimulate}
                disabled={isSimulating || !scenarioInput.trim()}
                className="w-full mt-3 px-6 py-2 bg-sky-600 text-white rounded-lg font-semibold shadow-md hover:bg-sky-500 disabled:opacity-50"
            >
                {isSimulating ? 'Simulating...' : 'Simulate Scenario'}
            </button>
            {(isSimulating || scenarioResult) && (
                <div className="mt-4 p-4 bg-slate-900 rounded-lg">
                    {isSimulating && <LoadingDots />}
                    {scenarioResult && <div>{renderMarkdown(scenarioResult)}</div>}
                </div>
            )}
        </div>
    );
};


export const RiskDashboard: React.FC<RiskDashboardProps> = ({ dashboardData, onStartOver, onSendToChat }) => {
    const { score, report, answers } = dashboardData;
    const summaryRef = useRef<HTMLDivElement>(null);

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Interactive Risk Dashboard" ratsPowered={true} />
            <div className="flex-grow overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                     <div ref={summaryRef} className="space-y-6 bg-slate-800 p-2">
                        <RATSeScoreComponent score={score} isProjected={true} />
                        <RadarChart score={score} />
                    </div>
                    <ScenarioSimulationEngine report={report} />
                    <MindMapComponent answers={answers} />
                </div>
                <div className="bg-slate-900 rounded-xl border border-slate-700 flex flex-col">
                    <h3 className="p-4 border-b border-slate-700 font-semibold text-gray-200">AI-Powered Deep Dive</h3>
                    <div className="flex-grow overflow-y-auto p-4">{renderMarkdown(report)}</div>
                </div>
            </div>
            <div className="p-4 bg-slate-800 border-t border-slate-700 flex justify-between items-center">
                 <div className="flex gap-2">
                     <button 
                        onClick={() => handleScreenshot(summaryRef)}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2"
                    >
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        Download Image
                    </button>
                    <button 
                        onClick={() => handleDownloadText(report, 'risk-assessment-report.txt')}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2"
                    >
                         <span className="font-bold">TXT</span>
                        Download .txt
                    </button>
                    <button 
                        onClick={() => handleDownload(report, 'risk-assessment-report.md')}
                        className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600 flex items-center gap-2"
                    >
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Download Report
                    </button>
                 </div>
                <div className="flex gap-2">
                    <button onClick={onStartOver} className="bg-slate-700 text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-600">Start Over</button>
                    <button onClick={() => onSendToChat(report)} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-500 flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>Discuss with AI Chat
                    </button>
                </div>
            </div>
        </div>
    );
};