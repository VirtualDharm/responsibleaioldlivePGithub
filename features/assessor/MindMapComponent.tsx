
import React from 'react';
import { AssessorAnswers } from '../../types';

export const MindMapComponent: React.FC<{ answers: AssessorAnswers }> = ({ answers }) => {
    const MindMapNode: React.FC<{ text: string; color: string; isCenter?: boolean }> = ({ text, color, isCenter = false }) => (
        <div className={`p-3 rounded-lg shadow-md ${color} ${isCenter ? 'font-bold text-lg' : 'text-sm'}`}>{text}</div>
    );
    const Branch: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
        <div className="p-4 bg-slate-700 rounded-lg">
            <h4 className="font-bold text-sky-300 mb-2">{title}</h4>
            <div className="space-y-2">{children}</div>
        </div>
    );
    return (
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-bold text-lg text-gray-100 mb-4">Risk Assessment Mind Map</h3>
            <div className="flex flex-col items-center space-y-4">
                <MindMapNode text={answers.govern_purpose || "AI Project"} color="bg-emerald-500 text-white" isCenter={true} />
                <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Branch title="Govern"><MindMapNode text={answers.govern_users || "No users specified"} color="bg-slate-600 text-gray-300" /><MindMapNode text={answers.govern_accountability || "No accountability plan"} color="bg-slate-600 text-gray-300" /></Branch>
                    <Branch title="Map"><MindMapNode text={answers.map_risks.length > 0 ? answers.map_risks.join(', ') : 'No risks selected'} color="bg-red-800 text-red-200" /><MindMapNode text={answers.map_outcome || "No negative outcomes mapped"} color="bg-slate-600 text-gray-300" /></Branch>
                    <Branch title="Measure"><MindMapNode text={answers.measure_accuracy || "No accuracy metrics"} color="bg-slate-600 text-gray-300" /><MindMapNode text={answers.measure_fairness || "No fairness metrics"} color="bg-slate-600 text-gray-300" /></Branch>
                    <Branch title="Manage"><MindMapNode text={answers.manage_mitigation || "No mitigation plan"} color="bg-slate-600 text-gray-300" /><MindMapNode text={answers.manage_monitoring || "No monitoring plan"} color="bg-slate-600 text-gray-300" /><MindMapNode text={answers.manage_efficiency || "No efficiency plan"} color="bg-slate-600 text-gray-300" /></Branch>
                </div>
            </div>
        </div>
    );
};
