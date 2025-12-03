

import React, { useState, useRef } from 'react';
import { GeneratorPillarAnswers, RATSeScore } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { RATSeScoreComponent } from '../../components/shared/RATSeScoreComponent';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { RadarChart } from '../../components/shared/RadarChart';
import { handleScreenshot } from '../../utils/screenshot';

interface GeneratorWizardProps { onSubmit: (answers: GeneratorPillarAnswers) => void; initialAnswers: GeneratorPillarAnswers; }
const GeneratorWizard: React.FC<GeneratorWizardProps> = ({ onSubmit, initialAnswers }) => {
    const [answers, setAnswers] = useState(initialAnswers);

    const handleChange = (pillar: keyof GeneratorPillarAnswers, value: string) => {
        setAnswers(prev => ({ ...prev, [pillar]: value }));
    };

    const Question: React.FC<{ pillar: keyof GeneratorPillarAnswers; title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div className="bg-slate-700 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-200">{title}</h3>
            <div className="mt-2 space-x-4 text-sm">{children}</div>
        </div>
    );

    const RadioOption: React.FC<{ pillar: keyof GeneratorPillarAnswers; value: string; label: string }> = ({ pillar, value, label }) => (
        <label className="inline-flex items-center">
            <input type="radio" className="form-radio text-emerald-500 bg-slate-600" name={pillar} value={value} checked={answers[pillar] === value} onChange={() => handleChange(pillar, value)} />
            <span className="ml-2 text-gray-300">{label}</span>
        </label>
    );

    return (
        <div className="space-y-4">
            <Question pillar="safety" title="🛡️ Safety & Reliability: How should this code handle errors?">
                <RadioOption pillar="safety" value="Basic try/catch" label="Basic try/catch" />
                <RadioOption pillar="safety" value="Detailed validation and logging" label="Detailed validation & logging" />
                <RadioOption pillar="safety" value="Fail silently" label="Fail silently" />
            </Question>
            <Question pillar="privacy" title="🔒 Privacy & Security: What is the data's sensitivity level?">
                <RadioOption pillar="privacy" value="Public / Non-sensitive" label="Public" />
                <RadioOption pillar="privacy" value="User data (not PII)" label="User Data (non-PII)" />
                <RadioOption pillar="privacy" value="Sensitive / PII" label="Sensitive / PII" />
            </Question>
            <Question pillar="transparency" title="🔍 Transparency: How detailed should comments be?">
                <RadioOption pillar="transparency" value="Minimal" label="Minimal" />
                <RadioOption pillar="transparency" value="Standard" label="Standard" />
                <RadioOption pillar="transparency" value="Highly Detailed (for beginners)" label="Highly Detailed" />
            </Question>
            <Question pillar="ethicalAndEquitable" title="⚖️ Ethical & Equitable: Does this code make decisions affecting people?">
                <RadioOption pillar="ethicalAndEquitable" value="Yes, directly" label="Yes, directly" />
                <RadioOption pillar="ethicalAndEquitable" value="Yes, indirectly" label="Yes, indirectly" />
                <RadioOption pillar="ethicalAndEquitable" value="No" label="No" />
            </Question>
            <Question pillar="accountability" title="✍️ Accountability: Should it include logging?">
                <RadioOption pillar="accountability" value="No logging" label="None" />
                <RadioOption pillar="accountability" value="Log important actions" label="Important actions" />
                <RadioOption pillar="accountability" value="Log all major steps and decisions" label="All major steps" />
            </Question>
            <Question pillar="environmental" title="🌱 Environmental: What is the priority for efficiency?">
                <RadioOption pillar="environmental" value="Performance is critical" label="Performance" />
                <RadioOption pillar="environmental" value="Efficiency is critical" label="Efficiency" />
                <RadioOption pillar="environmental" value="Balanced approach" label="Balanced" />
            </Question>
            <button onClick={() => onSubmit(answers)} className="w-full mt-4 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">
                Continue to Prompt
            </button>
        </div>
    );
};

const CapabilitiesNotice: React.FC = () => (
    <div className="bg-slate-800 border border-slate-600 rounded-xl p-6 max-w-3xl mx-auto mb-8 shadow-lg">
        <h3 className="text-lg font-bold text-emerald-400 mb-3 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Operational Boundaries: Defensible Code Only
        </h3>
        <p className="text-gray-300 text-sm mb-4 leading-relaxed">
            This engine is optimized for <strong>Governance Injection</strong>, not volume. We do not generate full-stack applications. We generate <strong>audit-ready components</strong> where safety is more critical than speed.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-700 bg-opacity-50 p-3 rounded-lg border border-slate-600">
                <h4 className="font-bold text-sky-300 text-sm mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Optimized For
                </h4>
                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                    <li><strong>Safety-Critical Logic</strong> (e.g., Credit checks, Triage)</li>
                    <li><strong>PII Sanitization</strong> & Data Handling</li>
                    <li><strong>Fairness Metrics</strong> & Bias Detection</li>
                    <li><strong>TinyML / Rule-Based</strong> Inference</li>
                </ul>
            </div>
            <div className="bg-slate-700 bg-opacity-50 p-3 rounded-lg border border-slate-600">
                <h4 className="font-bold text-amber-400 text-sm mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    Constraints
                </h4>
                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                    <li><strong>Cap: ~200 Lines</strong> per generation</li>
                    <li>No UI Frameworks (React, Vue)</li>
                    <li>No Boilerplate / Full App Scaffolding</li>
                    <li>Focus: <strong>Defensibility Convenience</strong></li>
                </ul>
            </div>
        </div>
    </div>
);

interface CodeGeneratorProps { assessorReport: string | null; chatReport: string | null; docReport: string | null; }
const ResponsibleCodeGenerator: React.FC<CodeGeneratorProps> = ({ assessorReport, chatReport, docReport }) => {
    const [generatorPrompt, setGeneratorPrompt] = useState('');
    const [generatedCode, setGeneratedCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [language, setLanguage] = useState('python');
    const [projectedScore, setProjectedScore] = useState<RATSeScore | null>(null);
    const [useAssessor, setUseAssessor] = useState(false);
    const [useChat, setUseChat] = useState(false);
    const [useDoc, setUseDoc] = useState(false);
    const [wizardStep, setWizardStep] = useState('start');
    const [pillarAnswers, setPillarAnswers] = useState<GeneratorPillarAnswers>({
        safety: 'Detailed validation and logging', privacy: 'Public / Non-sensitive', transparency: 'Standard', ethicalAndEquitable: 'No', accountability: 'Log important actions', environmental: 'Balanced approach'
    });
    const summaryRef = useRef<HTMLDivElement>(null);

    const handleWizardSubmit = (answers: GeneratorPillarAnswers) => {
        setPillarAnswers(answers);
        setWizardStep('prompting');
    };
    
    const getScoreAsMarkdown = (score: RATSeScore | null): string => {
        if (!score || !score.pillars) return '';
        let markdown = `## Projected RATSe Score\n\n**Maturity Level:** ${score.overallMaturityLevel}\n**Performance Index:** ${score.performanceIndex}/100\n**Evidence Assurance Level:** ${score.evidenceAssuranceLevel}\n\n`;
        Object.entries(score.pillars).forEach(([pillar, data]) => {
            markdown += `### ${pillar}\n- **Level:** ${data.level}\n- **Reasoning:** ${data.reasoning}\n\n`;
        });
        return markdown;
    };


    const handleGenerate = async () => {
        if (!generatorPrompt.trim() || isLoading) return;
        setIsLoading(true);
        setGeneratedCode('');
        setProjectedScore(null);

        let contextString = '';
        if (useAssessor && assessorReport) contextString += `\n\n**CRITICAL CONTEXT from Risk Assessment Blueprint:**\n---\n${assessorReport}\n---`;
        if (useChat && chatReport) contextString += `\n\n**CRITICAL CONTEXT from Chat Deep Dive Summary:**\n---\n${chatReport}\n---`;
        if (useDoc && docReport) contextString += `\n\n**CRITICAL CONTEXT from Documentation (Model Card/Datasheet):**\n---\n${docReport}\n---`;
        
        const instructions = { 
            safety: { 'Basic try/catch': 'Include basic try/catch blocks for error handling.', 'Detailed validation and logging': 'Include detailed input validation and log errors to a monitoring service.', 'Fail silently': 'The code should fail silently and return a null or default value on error.' }, 
            privacy: { 'Public / Non-sensitive': 'The data is public; no special privacy measures are needed.', 'User data (not PII)': 'Handle user data with care. Avoid logging raw user content if possible.', 'Sensitive / PII': 'CRITICAL: This code handles sensitive/PII data. Add comments on data sanitization, anonymization, and secure handling. Avoid logging any sensitive fields.' }, 
            transparency: { 'Minimal': 'Add only essential comments for complex logic.', 'Standard': 'Generate well-commented code with clear variable names.', 'Highly Detailed (for beginners)': 'Generate highly detailed, line-by-line comments suitable for a junior developer or for educational purposes.' }, 
            ethicalAndEquitable: { 'Yes, directly': 'CRUCIAL: This code directly impacts users. Add specific comments highlighting potential bias points in the logic and suggest metrics for a fairness/equity audit.', 'Yes, indirectly': 'This code indirectly contributes to a decision-making system. Add a general comment about monitoring downstream fairness and equity implications.', 'No': 'No specific fairness or equity considerations are required.' }, 
            accountability: { 'No logging': 'No logging is required.', 'Log important actions': 'Add logging for important actions, decisions, or state changes.', 'Log all major steps and decisions': 'Implement comprehensive logging for all major function calls, decisions, and error states.' },
            environmental: { 'Performance is critical': 'Optimize for raw performance, even if it requires more computational resources.', 'Efficiency is critical': 'Prioritize computational efficiency and low resource usage. Use efficient algorithms and data structures.', 'Balanced approach': 'Provide a good balance between performance and resource efficiency.' }
        };
        
        const responsibleCodeGenPrompt = `
            You are an expert software developer specializing in ethical and secure applications. 
            Your response MUST be a JSON object with two keys: "score" and "code".
            - "score": A JSON object with the Fourth Wave metrics: "overallMaturityLevel", "performanceIndex", "evidenceAssuranceLevel", and the 6 "pillars".
            - "code": The generated code as a markdown string.

            **CRITICAL REQUIREMENT:** Within the generated code, you MUST add inline comments to explain how specific lines of code address the responsible AI instructions below. For example: "// Handles potential errors for improved safety." or "// Logs the decision for accountability."
            
            ${contextString}

            Based on ALL context, fulfill the following request:
            **Task:** Generate a code snippet in ${language}.
            **User Request:** ${generatorPrompt}

            **CRITICAL INSTRUCTIONS - Adhere to these contextual requirements:**
             - **Safety & Reliability:** ${instructions.safety[pillarAnswers.safety]}
            - **Privacy & Security:** ${instructions.privacy[pillarAnswers.privacy]}
            - **Transparency & Explainability:** ${instructions.transparency[pillarAnswers.transparency]}
            - **Ethical & Equitable:** ${instructions.ethicalAndEquitable[pillarAnswers.ethicalAndEquitable]}
            - **Accountability & Logging:** ${instructions.accountability[pillarAnswers.accountability]}
            - **Environmental Efficiency:** ${instructions.environmental[pillarAnswers.environmental]}
        `;

        try {
            const parsedResult = await GeminiService.getGeneratedCode(responsibleCodeGenPrompt);
            setGeneratedCode(parsedResult.code);
            setProjectedScore(parsedResult.score);
        } catch (error) {
            setGeneratedCode(`// Error: Could not generate code. ${error instanceof Error ? error.message : ''}`);
        } finally { setIsLoading(false); }
    };

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Responsible Code Generator" ratsPowered={true} />
            <div className="flex-1 flex flex-col p-4 md:p-6 space-y-4 overflow-y-auto">
                {wizardStep === 'start' && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <h2 className="text-xl font-semibold text-gray-200 mb-6">Generate Defensible, Audit-Ready Logic</h2>
                        
                        <CapabilitiesNotice />

                        <p className="text-gray-400 mt-2 max-w-md">The wizard will guide you through the <strong>RATSe compliance checks</strong> before generation begins.</p>
                        <button onClick={() => setWizardStep('questions')} className="mt-6 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">Start Compliance Wizard</button>
                    </div>
                )}
                {wizardStep === 'questions' && <GeneratorWizard onSubmit={handleWizardSubmit} initialAnswers={pillarAnswers} />}
                {wizardStep === 'prompting' && (
                    <>
                        <div className="bg-slate-700 p-4 rounded-lg">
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
                        <div className="flex space-x-3">
                            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="rounded-lg p-3 bg-slate-700 text-gray-200 border border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                                <option value="python">Python</option><option value="javascript">JavaScript</option><option value="html">HTML</option>
                            </select>
                            <input type="text" value={generatorPrompt} onChange={(e) => setGeneratorPrompt(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleGenerate()} className="flex-grow rounded-lg p-3 bg-slate-700 text-gray-200 border border-slate-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g., A function to validate age and log failures for audit..." disabled={isLoading} />
                            <button onClick={handleGenerate} className="px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors disabled:opacity-50" disabled={isLoading || !generatorPrompt.trim()}>{isLoading ? <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : 'Generate'}</button>
                        </div>
                        <div className="flex-grow bg-slate-900 rounded-xl border border-slate-700 h-full min-h-[400px] flex flex-col">
                            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                                <span className="font-semibold text-gray-300">Generated Code</span>
                                <div className="flex items-center gap-2">
                                    {generatedCode && !isLoading && (
                                        <>
                                            <button
                                                onClick={() => handleScreenshot(summaryRef, 'code-generator-summary.png')}
                                                className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            </button>
                                            <button
                                                onClick={() => handleDownloadText(getScoreAsMarkdown(projectedScore) + generatedCode, 'generated-code.txt')}
                                                className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                            >
                                                <span className="font-bold">TXT</span>
                                            </button>
                                            <button
                                                onClick={() => handleDownload(getScoreAsMarkdown(projectedScore) + generatedCode, 'generated-code.md')}
                                                className="bg-slate-700 text-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-slate-600 flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            </button>
                                        </>
                                    )}
                                    <button onClick={() => { setWizardStep('questions'); setGeneratedCode(''); setGeneratorPrompt(''); }} className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-block">Restart Wizard</button>
                                </div>
                            </div>
                            <div className="p-4 overflow-auto flex-grow">
                                {isLoading && <div className="text-center text-gray-500 flex items-center justify-center h-full"><LoadingDots /></div>}
                                {generatedCode && !isLoading && (
                                    <div className="space-y-6">
                                        <div ref={summaryRef} className="space-y-6 bg-slate-900 p-2">
                                            <RATSeScoreComponent score={projectedScore} isProjected={true} />
                                            <RadarChart score={projectedScore} />
                                        </div>
                                        <div>{renderMarkdown(generatedCode)}</div>
                                    </div>
                                )}
                                {!generatedCode && !isLoading && <div className="text-center text-gray-500 flex items-center justify-center h-full">Your responsibly generated code will appear here.</div>}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ResponsibleCodeGenerator;