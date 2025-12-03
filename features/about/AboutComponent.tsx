
import React from 'react';
import { AppHeader } from '../../components/shared/AppHeader';

const AboutComponent: React.FC = () => (
    <div className="flex flex-col h-full">
        <AppHeader title="About This App" />
        <div className="flex-grow overflow-y-auto p-4 md:p-8 text-gray-300 space-y-4">
            <h2 className="text-xl font-bold text-gray-100">Our Mission</h2>
            <p>This Responsible AI Suite is designed to help developers think critically about the ethical implications of their work. It provides a conversational guide, a code analysis tool, and a library of essential resources.</p>
            
            <h2 className="text-xl font-bold text-gray-100 mt-6">Tool Guide & Capabilities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">1. AI Chat</h3>
                    <p className="text-sm">A guided, Socratic dialogue with an AI Ethicist. Use this to explore the "unknown unknowns" of your project. It concludes with a "Deep Dive" button that generates a full RATSe risk report based on your conversation.</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">2. Risk Assessor</h3>
                    <p className="text-sm">The starting point for any project. A structured wizard that helps you define your Purpose, Stakeholders, and Risks *before* you write code. Generates a "Project Blueprint" and projected maturity score.</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">3. Code & Logic Analysis</h3>
                    <p className="text-sm">A static analysis auditor. Paste your code snippet (Python, JS, etc.) to get a line-by-line review flagging security vulnerabilities (like pickle deserialization), PII leaks, and bias risks.</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">4. Data Profiler</h3>
                    <p className="text-sm">A privacy-first "Health Check" for your datasets. Drag-and-drop a CSV to analyze missing values and class imbalances locally in your browser. Only the statistical summary is sent to the AI.</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">5. Documentation Generator</h3>
                    <p className="text-sm">Automated compliance. Generates technical artifacts (Model Cards, Datasheets) and organizational governance protocols (Whistleblower Policy, Ethics Charter, Incident Response Plan).</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">6. Code Generator</h3>
                    <p className="text-sm">Generates functional code snippets that come pre-packaged with "Responsible AI" best practices, including inline comments explaining safety checks, logging, and efficiency choices.</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">7. AI Scholar</h3>
                    <p className="text-sm">An academic research assistant trained to help you write Literature Reviews, Thesis Proposals, and Abstracts backed by a knowledge base of AI governance documents.</p>
                </div>
                 <div className="bg-slate-700 p-4 rounded-lg">
                    <h3 className="font-bold text-emerald-400 mb-2">8. Knowledge Library</h3>
                    <p className="text-sm">A curated Q&A engine powered by the world's leading AI frameworks (EU AI Act, NIST RMF, ISO standards). Ask questions to get cited, authoritative answers.</p>
                </div>
            </div>

            <h2 className="text-xl font-bold text-gray-100 mt-6">About the RATSe Framework</h2>
            <div className="bg-slate-700 p-4 rounded-lg text-sm space-y-2">
                <p className="text-gray-300">The <strong>Resilient AI Trust Score - Environmental (RATSe)</strong> is a framework designed to provide a comprehensive, lifecycle-oriented assessment of an AI system's trustworthiness. It is built on six key pillars:</p>
                <ul className="list-disc list-inside pl-5 text-gray-400 space-y-2">
                    <li><strong>Responsible:</strong> The systematic management of risks throughout the Al system's lifecycle with clear accountability and oversight. This pillar has been expanded to include holistic responsibility, measuring both internal governance and an organization's external contributions to societal capacity building and collaborative, pro-innovation regulatory engagement.</li>
                    <li><strong>Accountable:</strong> Adherence to and verifiable demonstration of compliance with established legal, regulatory, and ethical standards. This pillar is evolved beyond static compliance to measure proactive engagement with emerging regulatory bodies and readiness for new legal frameworks.</li>
                    <li><strong>Transparent:</strong> The capacity to provide meaningful, intelligible, and appropriate information about an AI system's function, capabilities, limitations, and decision-making logic to relevant stakeholders.</li>
                    <li><strong>Safe:</strong> The dynamic, socio-technical capability for a system to anticipate, withstand, adapt to, and recover from adverse conditions, including security threats, operational failures, and unexpected inputs.</li>
                    <li><strong>Ethical & Equitable:</strong> The alignment of an AI system's design, deployment, and outcomes with fundamental human values. This pillar mandates a dual focus: 1. Procedural Fairness: The technical mitigation of harmful bias and the promotion of non-discrimination across all relevant subgroups. 2. Substantive Equity: The strategic, proactive assessment of the system's potential to cause or exacerbate systemic disparities, ensuring it allocates resources and opportunities justly, and provides accessible mechanisms for the redress of harms.</li>
                    <li><strong>Environmental:</strong> The measurement, management, and mitigation of the environmental impacts of the AI system across its entire lifecycle, promoting computational and resource efficiency.</li>
                </ul>
                <p className="text-gray-300 mt-2">Instead of a simple pass/fail, RATSe uses a three-tiered maturity model (Foundational, Evolving, Advanced) to score systems, providing a clear roadmap for continuous improvement.</p>
            </div>

            <h2 className="text-xl font-bold text-gray-100 mt-6">Transparency: System Model Card</h2>
            <div className="bg-slate-700 p-6 rounded-lg border border-slate-600 shadow-lg">
                <h3 className="text-lg font-bold text-emerald-400 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Responsible AI Suite (v1.0)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                    <div>
                        <span className="block font-semibold text-gray-200">Model Architecture</span>
                        <span className="text-gray-400">Hybrid Neuro-Symbolic Governance Engine</span>
                    </div>
                    <div>
                        <span className="block font-semibold text-gray-200">Reasoning Engine</span>
                        <span className="text-gray-400">Large Language Model (LLM) fine-tuned via System Prompting</span>
                    </div>
                    <div>
                        <span className="block font-semibold text-gray-200">Edge Logic</span>
                        <span className="text-gray-400">Client-Side JavaScript (PapaParse) for PII-safe data profiling</span>
                    </div>
                    <div>
                        <span className="block font-semibold text-gray-200">Data Retention</span>
                        <span className="text-gray-400">Stateless. No user data is stored on servers.</span>
                    </div>
                    <div>
                        <span className="block font-semibold text-gray-200">Intended Use</span>
                        <span className="text-gray-400">AI Risk Assessment, Code Auditing, Governance Artifact Generation</span>
                    </div>
                    <div>
                        <span className="block font-semibold text-gray-200">Out of Scope</span>
                        <span className="text-gray-400">Legal advice, Full-stack app generation, Malware analysis</span>
                    </div>
                     <div className="md:col-span-2">
                        <span className="block font-semibold text-gray-200">Bias Mitigation Strategy</span>
                        <span className="text-gray-400">System instructions explicitly prioritize Fairness and Equity (RATSe Pillar 5) using a risk-weighted scoring algorithm.</span>
                    </div>
                </div>
            </div>

            <h2 className="text-xl font-bold text-gray-100 mt-6">Important Disclaimers</h2>
            <div className="bg-slate-700 p-4 rounded-lg text-sm space-y-4">
                <div>
                    <h3 className="font-bold text-yellow-400">Beta & Privacy Notice</h3>
                    <p className="text-gray-300 mt-1">This is a beta version of the Responsible AI Suite. To protect your privacy and intellectual property, this application <strong>does not save or store</strong> any of your chat conversations, code submitted for analysis, or code generation requests.</p>
                </div>
                <div>
                    <h3 className="font-bold text-yellow-400">AI-Generated Content</h3>
                    <p className="text-gray-300 mt-1">This content is AI-generated and may contain inaccuracies or errors. The information provided is for guidance purposes only and is not a substitute for professional advice. Please independently verify all critical information before use. Your use of this tool constitutes acceptance of these terms.</p>
                </div>
            </div>
        </div>
    </div>
);

export default AboutComponent;
