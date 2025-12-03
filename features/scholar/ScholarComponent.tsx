
import React, { useState } from 'react';
import { ScholarContext } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { renderMarkdown } from '../../utils/markdown';
import { allResources } from '../../data/knowledgeBase';

interface ScholarWizardProps { onSubmit: (context: ScholarContext) => void; initialContext: ScholarContext; }
const ScholarWizard: React.FC<ScholarWizardProps> = ({ onSubmit, initialContext }) => {
    const [context, setContext] = useState(initialContext);
    const handleChange = (key: keyof ScholarContext, value: string) => setContext(prev => ({ ...prev, [key]: value }));
    const Question: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (<div className="bg-slate-700 p-4 rounded-lg"><h3 className="font-semibold text-gray-200">{title}</h3><div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">{children}</div></div>);
    const RadioOption: React.FC<{ name: keyof ScholarContext; value: string; label: string }> = ({ name, value, label }) => (<label className="inline-flex items-center"><input type="radio" className="form-radio text-emerald-500 bg-slate-600" name={name} value={value} checked={context[name] === value} onChange={() => handleChange(name, value)} /><span className="ml-2 text-gray-300">{label}</span></label>);
    
    return (
        <div className="space-y-4 max-w-2xl mx-auto">
            <Question title="🎓 What is your current academic level?"><RadioOption name="level" value="High School" label="High School" /><RadioOption name="level" value="Undergraduate" label="Undergraduate" /><RadioOption name="level" value="PhD Candidate" label="PhD Candidate" /><RadioOption name="level" value="Professional" label="Professional" /></Question>
            <Question title="👥 Who is the intended audience for this work?"><RadioOption name="audience" value="General public" label="General Public" /><RadioOption name="audience" value="Academic peers" label="Academic Peers" /><RadioOption name="audience" value="A Professor" label="Professor" /></Question>
            <Question title="✍️ What is the desired tone?"><RadioOption name="tone" value="Formal & Objective" label="Formal & Objective" /><RadioOption name="tone" value="Persuasive" label="Persuasive" /><RadioOption name="tone" value="Explanatory" label="Explanatory" /></Question>
            <button onClick={() => onSubmit(context)} className="w-full mt-4 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">Continue to Task</button>
        </div>
    );
};

const ScholarComponent: React.FC = () => {
    const [wizardStep, setWizardStep] = useState('start');
    const [scholarContext, setScholarContext] = useState<ScholarContext>({ level: 'Undergraduate', audience: 'Professor', tone: 'Formal & Objective' });
    const [task, setTask] = useState('literature_review');
    const [userInput, setUserInput] = useState('');
    const [scholarResult, setScholarResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const prompts: { [key: string]: { label: string; placeholder: string } } = { literature_review: { label: "Literature Review", placeholder: "Enter a research topic, e.g., 'adversarial attacks on medical imaging AI'." }, thesis_proposal: { label: "Thesis Proposal Outline", placeholder: "Describe your research question or area of focus." }, article_abstract: { label: "Article Abstract", placeholder: "Paste the full text of your article here." }, };

    const handleGeneration = async () => {
        if (!userInput.trim()) return; 
        setIsLoading(true); 
        setScholarResult('');
        try {
            const knowledgeContext = allResources
                .map((f, index) => `[${index + 1}] Title: ${f.title}\nDescription: ${f.desc}`)
                .join('\n\n---\n\n');

            const result = await GeminiService.getScholarResponse(scholarContext, prompts[task].label, userInput, knowledgeContext);
            setScholarResult(result);
        } catch (error) { 
            setScholarResult("An error occurred during generation. Please try again.");
        } finally { 
            setIsLoading(false); 
        }
    };

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="AI Scholar" ratsPowered={true} />
            <div className="flex-1 flex flex-col p-4 md:p-6 space-y-4 overflow-y-auto">
                {wizardStep === 'start' && <div className="flex flex-col items-center justify-center h-full text-center"><h2 className="text-xl font-semibold text-gray-200">Begin by providing context for your task.</h2><p className="text-gray-400 mt-2 max-w-md">This helps the AI understand your academic needs for a more tailored response.</p><button onClick={() => setWizardStep('questions')} className="mt-6 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">Begin</button></div>}
                {wizardStep === 'questions' && <ScholarWizard onSubmit={(ctx) => { setScholarContext(ctx); setWizardStep('prompting'); }} initialContext={scholarContext} />}
                {wizardStep === 'prompting' && (
                    <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                        <div className="flex-1 flex flex-col">
                            <div className="flex justify-between items-center mb-2"><label htmlFor="scholar-task" className="font-semibold text-gray-300">Select a Task:</label><button onClick={() => { setWizardStep('questions'); setScholarResult(''); setUserInput(''); }} className="text-xs font-semibold text-sky-400 hover:text-sky-300">Restart Wizard</button></div>
                            <select id="scholar-task" value={task} onChange={(e) => setTask(e.target.value)} className="mb-4 p-3 bg-slate-700 text-gray-200 border border-slate-600 rounded-lg">{Object.entries(prompts).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}</select>
                            <label htmlFor="scholar-input" className="mb-2 font-semibold text-gray-300">Your Input:</label>
                            <textarea id="scholar-input" className="flex-grow rounded-xl bg-slate-700 text-gray-200 border border-slate-600 p-3 resize-none outline-none focus:ring-2 focus:ring-emerald-500 text-sm" placeholder={prompts[task].placeholder} value={userInput} onChange={(e) => setUserInput(e.target.value)} disabled={isLoading}></textarea>
                            <button onClick={handleGeneration} disabled={isLoading || !userInput.trim()} className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed">Generate</button>
                        </div>
                        <div className="flex-1 flex flex-col bg-slate-900 rounded-xl border border-slate-700">
                            <div className="p-4 border-b border-slate-700 flex justify-between items-center"><h2 className="font-semibold text-gray-300">Generated Output</h2></div>
                            <div className="flex-grow overflow-y-auto p-4">
                                {isLoading && <div className="flex justify-center items-center h-full"><LoadingDots /></div>}
                                {scholarResult && !isLoading && <div>{renderMarkdown(scholarResult)}</div>}
                                {!scholarResult && !isLoading && <div className="text-center text-gray-500 mt-8">Your scholarly output will appear here.</div>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ScholarComponent;
