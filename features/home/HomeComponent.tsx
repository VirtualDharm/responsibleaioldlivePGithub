
import React from 'react';
import { ActiveComponent } from '../../types';

interface HomeComponentProps {
    setActiveComponent: (component: ActiveComponent) => void;
}

const HomeComponent: React.FC<HomeComponentProps> = ({ setActiveComponent }) => {
    const ToolCard: React.FC<{ title: string; description: string; icon: React.ReactElement; componentName: ActiveComponent }> = ({ title, description, icon, componentName }) => (
        <button
            onClick={() => setActiveComponent(componentName)}
            className="bg-slate-700 p-6 rounded-lg text-left hover:bg-slate-600 transition-colors w-full"
        >
            <div className="flex items-center gap-4">
                <div className="text-emerald-400">{icon}</div>
                <div>
                    <h3 className="text-lg font-bold text-gray-100">{title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{description}</p>
                </div>
            </div>
        </button>
    );

    return (
        <div className="flex flex-col items-center w-full min-h-full text-center p-4 md:p-8 pt-10 md:pt-16 pb-12">
            <div className="mb-4 shrink-0">
                <svg className="w-16 h-16 text-emerald-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M2 7L12 12L22 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 22V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-100 shrink-0">Responsible AI Suite</h1>
            <p className="text-lg text-gray-400 mt-2 max-w-2xl shrink-0">Building AI that is Responsible, Accountable, Transparent, Safe, Ethical & Equitable, and Environmentally Aware.</p>
            <p className="text-xs text-green-400 italic mt-4 shrink-0">Beta Notice: Your data is not saved. AI-generated content may contain errors. Please verify all information.</p>
            <p className="text-xs text-yellow-400 italic mt-2 shrink-0">Created by Dr. Sharad Maheshwari, imagingsimplified@gmail.com</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-10 w-full max-w-4xl pb-8">
                <ToolCard
                    title="AI Chat"
                    description="A guided conversation to explore the responsible AI aspects of your project."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
                    componentName="chat"
                />
                <ToolCard
                    title="Risk Assessor"
                    description="Plan your project and get a projected RATSe score before you start coding."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
                    componentName="assessor"
                />
                <ToolCard
                    title="Code & Logic Analysis"
                    description="Get a context-aware RATSe audit for your existing code."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>}
                    componentName="analysis"
                />
                 <ToolCard
                    title="Data Profiler"
                    description="Run a client-side health check on your CSV dataset to detect bias & quality issues."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                    componentName="profiler"
                />
                 <ToolCard
                     title="Documentation"
                     description="Create Model Cards, Datasheets, and Governance protocols."
                     icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                     componentName="docs"
                />
                <ToolCard
                    title="Code Generator"
                    description="Generate new code with a projected RATSe score."
                    icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>}
                    componentName="generator"
                />
                <ToolCard
                    title="AI Scholar"
                    description="Your AI-powered research assistant for academic tasks."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
                    componentName="scholar"
                />
                 <ToolCard
                    title="Knowledge Library"
                    description="Get cited answers from EU AI Act, NIST, and Global Standards."
                    icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>}
                    componentName="knowledge"
                />
            </div>
        </div>
    );
};

export default HomeComponent;
