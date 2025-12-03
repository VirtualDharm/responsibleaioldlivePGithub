
import React from 'react';
import { DocAnswers } from '../../types';

interface DocQuestionTextProps {
    name: string;
    title: string;
    description: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}
const QuestionText: React.FC<DocQuestionTextProps> = ({ name, title, description, value, onChange }) => (
    <div>
        <label htmlFor={name} className="block text-md font-semibold text-gray-200">{title}</label>
        <p className="text-sm text-gray-400 mb-2">{description}</p>
        <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            rows={4}
            className="w-full rounded-lg bg-slate-700 text-gray-200 border border-slate-600 p-3 outline-none focus:ring-2 focus:ring-emerald-500"
        ></textarea>
    </div>
);

type ExtendedDocType = 'model_card' | 'datasheet' | 'governance_charter' | 'whistleblower_protocol' | 'incident_response';

interface DocWizardProps { 
    docType: ExtendedDocType; 
    answers: DocAnswers; 
    setAnswers: React.Dispatch<React.SetStateAction<DocAnswers>>; 
    onComplete: () => void; 
    onBack: () => void;
    onAutofill: () => void;
    isAutofilling: boolean;
    canAutofill: boolean;
}

export const DocWizard: React.FC<DocWizardProps> = ({ docType, answers, setAnswers, onComplete, onBack, onAutofill, isAutofilling, canAutofill }) => {
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => setAnswers(prev => ({ ...prev, [e.target.name]: e.target.value }));
    
    let questions: { name: string; title: string; desc: string; }[] = [];
    let title = '';

    switch(docType) {
        case 'model_card':
            title = 'Create a Model Card';
            questions = [
                { name: 'model_name', title: 'Model Name', desc: 'What is the official name of the model?' },
                { name: 'intended_use', title: 'Intended Use', desc: 'Describe the primary use cases and the target users for this model.' },
                { name: 'ethical_risks', title: 'Ethical Considerations & Risks', desc: 'What are the potential biases, fairness issues, or other ethical risks?' },
                { name: 'evaluation_datasets', title: 'Evaluation Data', desc: 'List the datasets used to evaluate the model’s performance.' },
            ];
            break;
        case 'datasheet':
            title = 'Create a Datasheet';
            questions = [
                { name: 'dataset_name', title: 'Dataset Name', desc: 'What is the official name of the dataset?' },
                { name: 'dataset_purpose', title: 'Purpose of the Dataset', desc: 'Why was this dataset created? What was its original goal?' },
                { name: 'collection_process', title: 'Collection Process', desc: 'How was the data collected? What was the sampling strategy?' },
                { name: 'recommended_uses', title: 'Recommended Uses', desc: 'What are the intended or recommended uses for this dataset?' },
            ];
            break;
        case 'governance_charter':
            title = 'Create an AI Ethics Board Charter';
            questions = [
                { name: 'org_name', title: 'Organization Name', desc: 'The name of the company or group establishing this charter.' },
                { name: 'core_values', title: 'Core Ethical Values', desc: 'List the 3-5 core values that will guide AI decision-making (e.g., Fairness, Privacy).' },
                { name: 'committee_structure', title: 'Committee Structure', desc: 'Who sits on the board? (e.g., C-Suite, Legal, External Experts).' },
                { name: 'authority_scope', title: 'Scope of Authority', desc: 'Does this board have veto power over deployments? Is it advisory only?' },
            ];
            break;
        case 'whistleblower_protocol':
            title = 'Create a Whistleblower Protocol';
            questions = [
                { name: 'org_name', title: 'Organization Name', desc: 'The name of the company or group.' },
                { name: 'reporting_channels', title: 'Reporting Channels', desc: 'How can employees report issues? (e.g., Anonymous web form, Third-party hotline).' },
                { name: 'protection_measures', title: 'Protection Measures', desc: 'How will the organization protect whistleblowers from retaliation?' },
                { name: 'investigation_process', title: 'Investigation Process', desc: 'Briefly describe how reports will be investigated and by whom.' },
            ];
            break;
        case 'incident_response':
            title = 'Create an Incident Response Plan (IRP)';
            questions = [
                { name: 'org_name', title: 'Organization Name', desc: 'The name of the company or group.' },
                { name: 'critical_systems', title: 'Critical AI Systems', desc: 'Which systems are covered by this plan? (e.g., Customer Chatbot, Loan Approval Model).' },
                { name: 'incident_levels', title: 'Incident Severity Levels', desc: 'Define what constitutes a Minor, Major, and Critical incident.' },
                { name: 'response_team', title: 'Response Team Roles', desc: 'Who is on the response team? (e.g., Incident Commander, Legal Lead, PR Lead).' },
            ];
            break;
    }

    const totalQuestions = questions.length;
    const answeredQuestions = questions.filter(q => answers[q.name] && answers[q.name].trim() !== '').length;
    const completenessPercentage = totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0;
    
    // Only Model Cards and Datasheets can use the Autofill from Assessor feature effectively
    const showAutofill = canAutofill && (docType === 'model_card' || docType === 'datasheet');

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-gray-100">{title}</h3>
                {showAutofill && (
                    <button 
                        onClick={onAutofill} 
                        disabled={isAutofilling}
                        className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white text-sm rounded-lg font-semibold shadow-md hover:bg-sky-500 disabled:opacity-50 disabled:cursor-wait"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        {isAutofilling ? 'Autofilling...' : 'Autofill from Assessor'}
                    </button>
                )}
            </div>

            <div className="mb-6">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-gray-300">Completeness Score</span>
                    <span className="text-sm font-bold text-emerald-400">{completenessPercentage}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2.5">
                    <div
                        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${completenessPercentage}%` }}
                    ></div>
                </div>
            </div>
            
            <div className="space-y-6">
                {questions.map(q => <QuestionText key={q.name} name={q.name} title={q.title} description={q.desc} value={answers[q.name] || ''} onChange={handleTextChange} />)}
            </div>

            <div className="flex justify-between mt-8">
                <button onClick={onBack} className="px-6 py-2 bg-slate-600 text-white rounded-lg font-semibold shadow-md hover:bg-slate-500">Back</button>
                <button onClick={onComplete} className="px-6 py-2 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600">Generate Document</button>
            </div>
        </div>
    );
};
