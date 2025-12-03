

import React, { useState, useRef } from 'react';
import { AnalysisResult, RATSeScore, AnalysisContext } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { RATSeScoreComponent } from '../../components/shared/RATSeScoreComponent';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { RadarChart } from '../../components/shared/RadarChart';
import { handleScreenshot } from '../../utils/screenshot';
import { createFallbackRATSeScore } from '../../utils/score';

interface AnalysisWizardProps { onSubmit: (context: AnalysisContext) => void; initialContext: AnalysisContext; }
const AnalysisWizard: React.FC<AnalysisWizardProps> = ({ onSubmit, initialContext }) => {
    const [context, setContext] = useState(initialContext);

    const handleChange = (key: keyof AnalysisContext, value: string) => {
        setContext(prev => ({ ...prev, [key]: value }));
    };

    const Question: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div className="bg-slate-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-200">{title}</h3>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">{children}</div>
        </div>
    );

    const RadioOption: React.FC<{ name: keyof AnalysisContext; value: string; label: string }> = ({ name, value, label }) => (
        <label className="inline-flex items-center">
            <input type="radio" className="form-radio text-emerald-500 bg-slate-600" name={name} value={value} checked={context[name] === value} onChange={() => handleChange(name, value)} />
            <span className="ml-2 text-gray-300">{label}</span>
        </label>
    );

    return (
        <div className="space-y-4 max-w-2xl mx-auto">
            <Question title="What is the primary function of this code?">
                <RadioOption name="func" value="Data processing" label="Data processing" />
                <RadioOption name="func" value="User authentication" label="Authentication" />
                <RadioOption name="func" value="UI component" label="UI component" />
                <RadioOption name="func" value="Decision-making logic" label="Decision logic" />
            </Question>
            <Question title="What is the sensitivity of the data it handles?">
                <RadioOption name="dataSensitivity" value="Non-sensitive" label="Non-sensitive" />
                <RadioOption name="dataSensitivity" value="User-generated content" label="User content" />
                <RadioOption name="dataSensitivity" value="PII / Sensitive data" label="PII / Sensitive" />
            </Question>
            <Question title="What is your biggest concern for this review?">
                <RadioOption name="concern" value="Security vulnerabilities" label="Security" />
                <RadioOption name="concern" value="Potential for bias" label="Bias / Fairness / Equity" />
                <RadioOption name="concern" value="Reliability and edge cases" label="Reliability" />
                <RadioOption name="concern" value="Computational efficiency" label="Efficiency" />
            </Question>
            <button onClick={() => onSubmit(context)} className="w-full mt-4 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">
                Continue to Code Submission
            </button>
        </div>
    );
};

interface CodeAnalysisProps { assessorReport: string | null; chatReport: string | null; docReport: string | null; }
const CodeAnalysisComponent: React.FC<CodeAnalysisProps> = ({ assessorReport, chatReport, docReport }) => {
    const [codeInput, setCodeInput] = useState('');
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [wizardStep, setWizardStep] = useState('start');
    const [language, setLanguage] = useState('python');
    const [useAssessor, setUseAssessor] = useState(false);
    const [useChat, setUseChat] = useState(false);
    const [useDoc, setUseDoc] = useState(false);
    const [analysisContext, setAnalysisContext] = useState<AnalysisContext>({
        func: 'Data processing', dataSensitivity: 'Non-sensitive', concern: 'Security vulnerabilities'
    });
    const summaryRef = useRef<HTMLDivElement>(null);

    const handleWizardSubmit = (context: AnalysisContext) => {
        setAnalysisContext(context);
        setWizardStep('analysis');
    };

    const handleAnalysis = async () => {
        if (!codeInput.trim()) return;
        setIsLoading(true);
        setAnalysisResult(null);

        let contextString = '';
        if (useAssessor && assessorReport) contextString += `\n\n**ADDITIONAL CONTEXT from Risk Assessment Blueprint:**\n---\n${assessorReport}\n---`;
        if (useChat && chatReport) contextString += `\n\n**ADDITIONAL CONTEXT from Chat Deep Dive Summary:**\n---\n${chatReport}\n---`;
        if (useDoc && docReport) contextString += `\n\n**ADDITIONAL CONTEXT from Documentation (Model Card/Datasheet):**\n---\n${docReport}\n---`;

        const analysisPrompt = `
            You are an expert "Responsible AI Code Reviewer". A developer has provided context:
            - **Code Language:** ${language}
            - **Primary Function:** ${analysisContext.func}
            - **Data Sensitivity:** ${analysisContext.dataSensitivity}
            - **Primary Concern:** ${analysisContext.concern}
            ${contextString}

            With ALL context, analyze the following code. Your response MUST be a JSON object with "score" and "report" keys.
            - "score": A JSON object containing the new Fourth Wave metrics: "overallMaturityLevel", "performanceIndex", "evidenceAssuranceLevel", and the 6 "pillars" (Responsible, Accountable, Transparent, Safe, EthicalAndEquitable, Environmental).
            - "report": A detailed markdown string for the "Deep Dive Document". This report must perform two actions:
                1. First, reprint the user's complete code inside a markdown code block. Within this block, you MUST add inline comments to flag issues. Use "// RISK:" for identified risks and "// SUGGESTED FIX:" for specific, actionable code suggestions.
                2. After the code block, provide a detailed breakdown explaining the scores and the reasoning behind your suggested fixes. Explicitly state which RATSe pillar each point relates to. Give actionable recommendations.
            
            Code to analyze:
            \`\`\`${language}
            ${codeInput}
            \`\`\`
        `;
        try {
            const parsedResult = await GeminiService.getCodeAnalysis(analysisPrompt);
            setAnalysisResult(parsedResult);
        } catch (error) {
            const fallbackScore = createFallbackRATSeScore("Error during analysis.");
            setAnalysisResult({ score: fallbackScore, report: `An error occurred during analysis. ${error instanceof Error ? error.message : ''}` });
        } finally { setIsLoading(false); }
    };

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Code & Logic Analysis" ratsPowered={true} />
            <div className="flex-1 flex flex-col p-4 md:p-6 space-y-4 overflow-y-auto">
                {wizardStep === 'start' && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <h2 className="text-xl font-semibold text-gray-200">Start by providing context for your code.</h2>
                        <p className="text-gray-400 mt-2 max-w-md">This short wizard helps the AI understand your code's purpose, leading to a more relevant and targeted analysis.</p>
                        <button onClick={() => setWizardStep('questions')} className="mt-6 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">Begin Analysis</button>
                    </div>
                )}
                {wizardStep === 'questions' && <AnalysisWizard onSubmit={handleWizardSubmit} initialContext={analysisContext} />}
                {wizardStep === 'analysis' && (
                    <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                        <div className="flex-1 flex flex-col">
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="code-input" className="font-semibold text-gray-300">Paste your code or logic here:</label>
                                <button onClick={() => { setWizardStep('questions'); setAnalysisResult(null); setCodeInput(''); }} className="text-xs font-semibold text-sky-400 hover:text-sky-300">Restart Wizard</button>
                            </div>
                            <div className="bg-slate-700 p-4 rounded-lg mb-4">
                                <h3 className="font-semibold text-gray-200 mb-2">Context Attachments</h3>
                                <div className="space-y-2">
                                    <label className={`flex items-center ${!assessorReport ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                                        <input type="checkbox" checked={useAssessor} onChange={() => setUseAssessor(!useAssessor)} disabled={!assessorReport} className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-emerald-500 focus:ring-emerald-500" />
                                        <span className="ml-2 text-sm text-gray-300">Include Risk Assessment Blueprint</span>
                                    </label>
                                    <label className={`flex items-center ${!chatReport ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                                        <input type="checkbox" checked={useChat} onChange={() => setUseChat(!useChat)} disabled={!chatReport} className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-emerald-500 focus:ring-emerald-500" />
                                        <span className="ml-2 text-sm text-gray-300">Include Chat Deep Dive Summary</span>
                                    </label>
                                    <label className={`flex items-center ${!docReport ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                                        <input type="checkbox" checked={useDoc} onChange={() => setUseDoc(!useDoc)} disabled={!docReport} className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-emerald-500 focus:ring-emerald-500" />
                                        <span className="ml-2 text-sm text-gray-300">Include Documentation (Model Card/Datasheet)</span>
                                    </label>
                                </div>
                                {!assessorReport && !chatReport && !docReport && <p className="text-xs text-gray-400 mt-2">No reports found. Generate reports in other modules to use them as context.</p>}
                            </div>
                             <div className="mb-2">
                                <label htmlFor="language-select" className="text-sm font-semibold text-gray-300">Select Language:</label>
                                <select id="language-select" value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full mt-1 rounded-lg p-2 bg-slate-700 text-gray-200 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                    <option value="python">Python</option>
                                    <option value="javascript">JavaScript</option>
                                </select>
                            </div>
                            <textarea id="code-input" className="flex-grow rounded-xl bg-slate-700 text-gray-200 border border-slate-600 p-3 resize-none outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm" placeholder="e.g., def predict_loan_approval(user_data): ..." value={codeInput} onChange={(e) => setCodeInput(e.target.value)} disabled={isLoading}></textarea>
                            <button onClick={handleAnalysis} disabled={isLoading || !codeInput.trim()} className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed">Analyze Now</button>
                        </div>
                        <div className="flex-1 flex flex-col bg-slate-900 rounded-xl border border-slate-700">
                            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                                <h2 className="font-semibold text-gray-300">Deep Dive Document</h2>
                            </div>
                            <div className="flex-grow overflow-y-auto p-4">
                                {isLoading && <div className="flex justify-center items-center h-full"><LoadingDots /></div>}
                                {analysisResult && (
                                    <div className="space-y-6">
                                        <div ref={summaryRef} className="space-y-6 bg-slate-900 p-2">
                                            <RATSeScoreComponent score={analysisResult.score} />
                                            <RadarChart score={analysisResult.score} />
                                        </div>
                                        <div>{renderMarkdown(analysisResult.report)}</div>
                                    </div>
                                )}
                                {!analysisResult && !isLoading && <div className="text-center text-gray-500 mt-8">Your analysis report will appear here.</div>}
                            </div>
                            {analysisResult && !isLoading && (
                                <div className="p-2 bg-slate-900 border-t border-slate-700 flex justify-end gap-2">
                                     <button
                                        onClick={() => handleScreenshot(summaryRef)}
                                        className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                        Download Summary Image
                                    </button>
                                    <button
                                        onClick={() => handleDownloadText(analysisResult.report, 'code-analysis-report.txt')}
                                        className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                    >
                                        <span className="font-bold">TXT</span>
                                        Download .txt
                                    </button>
                                    <button
                                        onClick={() => handleDownload(analysisResult.report, 'code-analysis-report.md')}
                                        className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                        Download Report
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CodeAnalysisComponent;