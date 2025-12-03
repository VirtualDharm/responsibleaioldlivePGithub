
import React from 'react';
import { AssessorAnswers } from '../../types';

type WizardPhase = 'govern' | 'map' | 'measure' | 'manage';

interface QuestionTextProps {
    name: keyof AssessorAnswers;
    title: string;
    description: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}
const QuestionText: React.FC<QuestionTextProps> = ({ name, title, description, value, onChange }) => (
    <div>
        <label htmlFor={name} className="block text-md font-semibold text-gray-200">{title}</label>
        <p className="text-sm text-gray-400 mb-2">{description}</p>
        <textarea id={name} name={name} value={value} onChange={onChange} rows={4} className="w-full rounded-lg bg-slate-700 text-gray-200 border border-slate-600 p-3 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
    </div>
);

interface QuestionCheckboxProps {
    title: string;
    description: string;
    options: string[];
    selected: string[];
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}
const QuestionCheckbox: React.FC<QuestionCheckboxProps> = ({ title, description, options, selected, onChange }) => (
    <div>
        <label className="block text-md font-semibold text-gray-200">{title}</label>
        <p className="text-sm text-gray-400 mb-2">{description}</p>
        <div className="grid grid-cols-2 gap-4">
            {options.map(opt => (
                <label key={opt} className="flex items-center p-3 bg-slate-700 rounded-lg border border-slate-600">
                    <input type="checkbox" value={opt} checked={selected.includes(opt)} onChange={onChange} className="h-4 w-4 rounded bg-slate-600 border-slate-500 text-emerald-500 focus:ring-emerald-500" />
                    <span className="ml-3 text-gray-300">{opt}</span>
                </label>
            ))}
        </div>
    </div>
);

interface WizardStepProps {
    title: string;
    onNext?: () => void;
    onBack?: () => void;
    isFinal?: boolean;
    children: React.ReactNode;
    onComplete?: () => void;
}
const WizardStep: React.FC<WizardStepProps> = ({ title, children, onNext, onBack, isFinal = false, onComplete }) => (
    <div className="max-w-3xl mx-auto">
        <h3 className="text-2xl font-bold text-gray-100 mb-4">{title}</h3>
        <div className="space-y-6">{children}</div>
        <div className="flex justify-between mt-8">
            <button onClick={onBack} disabled={!onBack} className="px-6 py-2 bg-slate-600 text-white rounded-lg font-semibold shadow-md hover:bg-slate-500 disabled:opacity-50">Back</button>
            {isFinal 
                ? <button onClick={onComplete} className="px-6 py-2 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600">Generate Dashboard</button> 
                : <button onClick={onNext} className="px-6 py-2 bg-sky-600 text-white rounded-lg font-semibold shadow-md hover:bg-sky-500">Next</button>
            }
        </div>
    </div>
);

interface RiskAssessorWizardProps {
    step: WizardPhase;
    setStep: (step: WizardPhase) => void;
    answers: AssessorAnswers;
    setAnswers: React.Dispatch<React.SetStateAction<AssessorAnswers>>;
    onComplete: () => void;
}

export const RiskAssessorWizard: React.FC<RiskAssessorWizardProps> = ({ step, setStep, answers, setAnswers, onComplete }) => {
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => setAnswers(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setAnswers(prev => ({ ...prev, map_risks: checked ? [...prev.map_risks, value] : prev.map_risks.filter(risk => risk !== value) }));
    };

    switch (step) {
        case 'govern': return <WizardStep title="Phase 1: Govern" onNext={() => setStep('map')}><QuestionText name="govern_purpose" title="System Purpose" description="What is the primary goal of this AI system?" value={answers.govern_purpose} onChange={handleTextChange} /><QuestionText name="govern_users" title="Users & Stakeholders" description="Who are the intended users? Who might be indirectly affected?" value={answers.govern_users} onChange={handleTextChange} /><QuestionText name="govern_accountability" title="Accountability" description="Who is responsible for the system’s outcomes?" value={answers.govern_accountability} onChange={handleTextChange} /></WizardStep>;
        case 'map': return <WizardStep title="Phase 2: Map" onNext={() => setStep('measure')} onBack={() => setStep('govern')}><QuestionCheckbox title="Potential Risks" description="Select the most relevant risks for this project." options={['Fairness & Equity', 'Privacy Violations', 'Security Vulnerabilities', 'Safety Hazards', 'Transparency Failures', 'Environmental Impact']} selected={answers.map_risks} onChange={handleCheckboxChange} /><QuestionText name="map_outcome" title="Potential Negative Outcome" description="Describe a realistic scenario where this system could cause harm." value={answers.map_outcome} onChange={handleTextChange} /></WizardStep>;
        case 'measure': return <WizardStep title="Phase 3: Measure" onNext={() => setStep('manage')} onBack={() => setStep('map')}><QuestionText name="measure_accuracy" title="Performance Metrics" description="How will you measure accuracy and performance?" value={answers.measure_accuracy} onChange={handleTextChange} /><QuestionText name="measure_fairness" title="Fairness Metrics" description="How will you test for bias across different population groups?" value={answers.measure_fairness} onChange={handleTextChange} /></WizardStep>;
        case 'manage': return <WizardStep title="Phase 4: Manage" onBack={() => setStep('measure')} isFinal={true} onComplete={onComplete}><QuestionText name="manage_mitigation" title="Risk Mitigation Plan" description="What specific steps will you take to prevent or reduce identified risks?" value={answers.manage_mitigation} onChange={handleTextChange} /><QuestionText name="manage_monitoring" title="Post-Deployment Monitoring" description="How will you monitor the system after it is deployed?" value={answers.manage_monitoring} onChange={handleTextChange} /><QuestionText name="manage_efficiency" title="Environmental Efficiency Plan" description="How will you monitor energy consumption and computational efficiency?" value={answers.manage_efficiency} onChange={handleTextChange} /></WizardStep>;
        default: return null;
    }
};