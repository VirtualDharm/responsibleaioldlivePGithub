

import React, { useState } from 'react';
import { DocAnswers } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { useReports } from '../../contexts/ReportContext';
import { DocWizard } from './DocWizard';

type ExtendedDocType = 'model_card' | 'datasheet' | 'governance_charter' | 'whistleblower_protocol' | 'incident_response';

const DocResultPage: React.FC<{ generatedDoc: string; docType: ExtendedDocType | null; onStartOver: () => void; }> = ({ generatedDoc, docType, onStartOver }) => (
    <div className="flex flex-col h-full">
        <div className="bg-slate-900 rounded-xl border border-slate-700 flex-1 flex flex-col">
            <div className="p-4 border-b border-slate-700 flex justify-between items-center"><h2 className="font-semibold text-gray-300">Generated Document</h2></div>
            <div className="flex-grow overflow-y-auto p-4">{renderMarkdown(generatedDoc)}</div>
        </div>
        <div className="flex justify-between mt-4">
            <div className="flex gap-2">
                <button
                    onClick={() => handleDownloadText(generatedDoc, `${docType?.replace('_', '-') || 'document'}.txt`)}
                    className="bg-slate-700 text-gray-200 px-4 py-2 rounded-lg font-semibold hover:bg-slate-600 flex items-center gap-2"
                >
                    <span className="font-bold">TXT</span>
                    Download .txt
                </button>
                <button
                    onClick={() => handleDownload(generatedDoc, `${docType?.replace('_', '-') || 'document'}.md`)}
                    className="bg-slate-700 text-gray-200 px-4 py-2 rounded-lg font-semibold hover:bg-slate-600 flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Download .md
                </button>
            </div>
            <button onClick={onStartOver} className="px-6 py-2 bg-slate-600 text-white rounded-lg font-semibold shadow-md hover:bg-slate-500">Create Another Document</button>
        </div>
    </div>
);

interface DocGenProps { onSetDocReport: (report: string) => void; }
const DocumentationGeneratorComponent: React.FC<DocGenProps> = ({ onSetDocReport }) => {
    const [wizardStep, setWizardStep] = useState<'start' | 'questions' | 'results'>('start');
    const [docType, setDocType] = useState<ExtendedDocType | null>(null);
    const [answers, setAnswers] = useState<DocAnswers>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isAutofilling, setIsAutofilling] = useState(false);
    const [generatedDoc, setGeneratedDoc] = useState('');
    const { assessorReport } = useReports();

    const handleStart = (type: ExtendedDocType) => { setDocType(type); setAnswers({}); setWizardStep('questions'); };
    
    const handleAutofill = async () => {
        if (!assessorReport || !docType || (docType !== 'model_card' && docType !== 'datasheet')) return;
        setIsAutofilling(true);
        try {
            const autofilledAnswers = await GeminiService.getAutofillData(assessorReport, docType);
            setAnswers(prev => ({ ...prev, ...autofilledAnswers }));
        } catch (error) {
            console.error("Autofill failed:", error);
        } finally {
            setIsAutofilling(false);
        }
    };
    
    const handleGenerate = async () => {
        setIsLoading(true); setGeneratedDoc('');
        const promptTemplates: Record<ExtendedDocType, string> = { 
            model_card: `You are an expert technical writer. Create a comprehensive "Model Card" in markdown format based on the following details. Elaborate on the user's points to create a professional document. Your response MUST be a JSON object with a single key "document" containing the full markdown string.`, 
            datasheet: `You are an expert data scientist. Create a comprehensive "Datasheet for a Dataset" in markdown format based on the following details. Elaborate on the user's points to create a professional document. Your response MUST be a JSON object with a single key "document" containing the full markdown string.`,
            governance_charter: `You are an expert Corporate Governance Consultant. Create a formal "AI Ethics Board Charter" in markdown format. This document should define the mandate, powers, and responsibilities of the AI Governance Committee. Ensure it sounds professional, authoritative, and aligns with global best practices (like NIST/OECD). Your response MUST be a JSON object with a single key "document" containing the full markdown string.`,
            whistleblower_protocol: `You are an expert Legal & Compliance Officer. Create a "Whistleblower Protection Protocol for AI Safety" in markdown format. This document must clearly outline how employees can report AI risks anonymously, the investigation process, and strong non-retaliation guarantees. Your response MUST be a JSON object with a single key "document" containing the full markdown string.`,
            incident_response: `You are an expert Site Reliability Engineer (SRE) and AI Risk Manager. Create an "AI Incident Response Plan (IRP)" in markdown format. This document should define severity levels for AI failures (e.g., bias detected, model drift, PII leak), roles of the response team, and the step-by-step escalation matrix. Your response MUST be a JSON object with a single key "document" containing the full markdown string.`
        };
        const fullPrompt = `${promptTemplates[docType!]}\n\n**USER-PROVIDED DETAILS:**\n${JSON.stringify(answers, null, 2)}`;
        try {
            const parsedResult = await GeminiService.getDocumentation(fullPrompt);
            setGeneratedDoc(parsedResult.document); onSetDocReport(parsedResult.document); setWizardStep('results');
        } catch (error) {
            setGeneratedDoc(`### Error\nAn error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`); setWizardStep('results');
        } finally { setIsLoading(false); }
    };

    if (isLoading) return <div className="flex flex-col h-full"><AppHeader title="Generating Document..." /><div className="flex flex-col items-center justify-center h-full text-center p-8"><LoadingDots /><p className="text-gray-400 mt-4">The AI is drafting your document...</p></div></div>;
    
    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Documentation Generator" ratsPowered={true} />
            <div className="flex-grow overflow-y-auto p-4 md:p-6">
                {wizardStep === 'start' && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <h2 className="text-xl font-semibold text-gray-200">Create Essential AI Documentation</h2>
                        <p className="text-gray-400 mt-2 max-w-md">Promote transparency and accountability by creating standardized documentation for your models, datasets, and governance processes.</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 w-full max-w-4xl">
                            <div className="bg-slate-700 p-6 rounded-xl border border-slate-600 hover:border-emerald-500 transition-colors">
                                <h3 className="text-lg font-bold text-emerald-400 mb-2">Technical Artifacts</h3>
                                <p className="text-sm text-gray-400 mb-4">Standard documentation for technical transparency.</p>
                                <div className="flex flex-col gap-3">
                                    <button onClick={() => handleStart('model_card')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold text-sm transition-colors text-left flex items-center gap-2">
                                        <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        Create Model Card
                                    </button>
                                    <button onClick={() => handleStart('datasheet')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold text-sm transition-colors text-left flex items-center gap-2">
                                        <svg className="w-4 h-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                        Create Datasheet
                                    </button>
                                </div>
                            </div>

                            <div className="bg-slate-700 p-6 rounded-xl border border-slate-600 hover:border-emerald-500 transition-colors">
                                <h3 className="text-lg font-bold text-purple-400 mb-2">Governance Artifacts</h3>
                                <p className="text-sm text-gray-400 mb-4">Operational documents for organizational accountability.</p>
                                <div className="flex flex-col gap-3">
                                    <button onClick={() => handleStart('governance_charter')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold text-sm transition-colors text-left flex items-center gap-2">
                                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                        Ethics Board Charter
                                    </button>
                                    <button onClick={() => handleStart('whistleblower_protocol')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold text-sm transition-colors text-left flex items-center gap-2">
                                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                                        Whistleblower Protocol
                                    </button>
                                    <button onClick={() => handleStart('incident_response')} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold text-sm transition-colors text-left flex items-center gap-2">
                                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                        Incident Response Plan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {wizardStep === 'questions' && docType && 
                    <DocWizard 
                        docType={docType} 
                        answers={answers} 
                        setAnswers={setAnswers} 
                        onComplete={handleGenerate} 
                        onBack={() => setWizardStep('start')}
                        onAutofill={handleAutofill}
                        isAutofilling={isAutofilling}
                        canAutofill={!!assessorReport}
                    />
                }
                {wizardStep === 'results' && <DocResultPage generatedDoc={generatedDoc} docType={docType} onStartOver={() => setWizardStep('start')} />}
            </div>
        </div>
    );
};

export default DocumentationGeneratorComponent;