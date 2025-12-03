
import React, { useState } from 'react';
import { AssessorAnswers, DashboardData, RATSeScore } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { RiskDashboard } from './RiskDashboard';
import { RiskAssessorWizard } from './RiskAssessorWizard';
import { createFallbackRATSeScore } from '../../utils/score';

type WizardPhase = 'govern' | 'map' | 'measure' | 'manage';

interface RiskAssessorProps {
    onSendToChat: (report: string) => void;
    onSetAssessorReport: (report: string) => void;
}

const RiskAssessorComponent: React.FC<RiskAssessorProps> = ({ onSendToChat, onSetAssessorReport }) => {
    const [wizardStep, setWizardStep] = useState<'start' | WizardPhase | 'dashboard'>('start');
    const [answers, setAnswers] = useState<AssessorAnswers>({ govern_purpose: '', govern_users: '', govern_accountability: '', map_risks: [], map_outcome: '', measure_accuracy: '', measure_fairness: '', manage_mitigation: '', manage_monitoring: '', manage_efficiency: '' });
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerateDashboard = async () => {
        setIsLoading(true);
        const userPlan = `## Project Plan\n- **Purpose:** ${answers.govern_purpose}\n- **Users:** ${answers.govern_users}\n- **Accountability:** ${answers.govern_accountability}\n- **Identified Risks:** ${answers.map_risks.join(', ') || 'None'}\n- **Negative Outcome Scenario:** ${answers.map_outcome}\n- **Performance Metrics:** ${answers.measure_accuracy}\n- **Fairness Metrics:** ${answers.measure_fairness}\n- **Mitigation Plan:** ${answers.manage_mitigation}\n- **Monitoring Plan:** ${answers.manage_monitoring}\n- **Efficiency Plan:** ${answers.manage_efficiency}`;
        
        const analysisPrompt = `You are an AI ethicist. Analyze this project plan and generate a "Deep Dive" document based on the RATSe framework. 
        Your response MUST be a JSON object with "score" and "report" keys. 
        - The "score" key must contain the new Fourth Wave metrics: "overallMaturityLevel" (Foundational/Evolving/Advanced based on weak link), "performanceIndex" (0-100 based on average), "evidenceAssuranceLevel" (A/B/C based on evidence type), and "pillars" (the 6 pillar scores).
        - The "report" key must be a markdown string with sections for "Key Risk Areas", "Actionable Recommendations", and "Guiding Questions". In these sections, you MUST explicitly state which RATSe pillar each point relates to (e.g., "From a **Safety** perspective..."). Crucially, also include a "Compliance Considerations" section that references potential overlaps with major frameworks like the EU AI Act (risk tiers) or GDPR (data privacy) where relevant.
        
        **User's Project Plan:**
        ${userPlan}`;
        
        try {
            const parsedResult = await GeminiService.getRiskDashboard(analysisPrompt);
            setDashboardData({ ...parsedResult, answers });
            onSetAssessorReport(parsedResult.report);
            setWizardStep('dashboard');
        } catch (error) {
            const fallbackScore = createFallbackRATSeScore("Error during dashboard generation.");
            setDashboardData({ score: fallbackScore, report: `### An Error Occurred\n\n${error instanceof Error ? error.message : 'Unknown error'}`, answers });
            setWizardStep('dashboard');
        } finally { setIsLoading(false); }
    };

    const handleStartOver = () => {
        setWizardStep('start');
        setAnswers({ govern_purpose: '', govern_users: '', govern_accountability: '', map_risks: [], map_outcome: '', measure_accuracy: '', measure_fairness: '', manage_mitigation: '', manage_monitoring: '', manage_efficiency: '' });
        setDashboardData(null);
    };

    if (isLoading) return <div className="flex flex-col h-full"><AppHeader title="Analyzing Your Plan..." ratsPowered={true} /><div className="flex flex-col items-center justify-center h-full text-center p-8"><LoadingDots /><p className="text-gray-400 mt-4">The AI is analyzing your project blueprint...</p></div></div>;
    if (wizardStep === 'dashboard' && dashboardData) return <RiskDashboard dashboardData={dashboardData} onStartOver={handleStartOver} onSendToChat={onSendToChat} />;
    
    return (
        <div className="flex flex-col h-full">
            <AppHeader title="AI Project Scoping & Risk Assessment" ratsPowered={true} />
            <div className="flex-grow overflow-y-auto p-4 md:p-6">
                {wizardStep === 'start' ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-4 md:p-8">
                        <h2 className="text-xl font-semibold text-gray-200">Plan Your Project with Responsibility in Mind</h2>
                        <p className="text-gray-400 mt-2 max-w-md">This wizard helps you identify risks and create a blueprint for trustworthy AI *before* you write any code.</p>
                        <button onClick={() => setWizardStep('govern')} className="mt-6 px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors">Begin Assessment</button>
                    </div>
                ) : (
                    <RiskAssessorWizard step={wizardStep as WizardPhase} setStep={setWizardStep as (s: WizardPhase) => void} answers={answers} setAnswers={setAnswers} onComplete={handleGenerateDashboard} />
                )}
            </div>
        </div>
    );
};

export default RiskAssessorComponent;
