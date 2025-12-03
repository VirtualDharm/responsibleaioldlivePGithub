
import React, { useState } from 'react';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { renderMarkdown } from '../../utils/markdown';
import { allResources } from '../../data/knowledgeBase';

const KnowledgeCenterComponent: React.FC = () => {
    const [query, setQuery] = useState('');
    const [answer, setAnswer] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Group resources by category for rendering
    const resourcesByCategory = allResources.reduce((acc, resource) => {
        const category = ('category' in resource && resource.category) || ('region' in resource && resource.region) || 'General';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(resource);
        return acc;
    }, {} as { [key: string]: typeof allResources });
    
    // Define the order of categories
    const categoryOrder = [
        'Brazil 🇧🇷', 'Canada 🇨🇦', 'China 🇨🇳', 'Europe 🇪🇺', 'Global 🌐', 
        'India 🇮🇳', 'Saudi Arabia 🇸🇦', 'Singapore 🇸🇬', 'USA 🇺🇸',
        'Ethics & Industry', 'Explainability & XAI', 'Healthcare ⚕️', 'Finance 💰',
        'Education 🎓', 'Government 🏛️', 'E-commerce 🛒', 'Logistics 🚚', 'Media 🎬',
        'Standards 🌐', 'Academia'
    ];


    const handleAskQuestion = async (question: string) => {
        if (!question.trim() || isLoading) return;
        setQuery(question); // Set query for input field
        setIsLoading(true);
        setAnswer('');
        try {
            const context = allResources
                .map(f => `Title: ${f.title}\nDescription: ${f.desc}\nURL: ${f.url}`)
                .join('\n\n---\n\n');
            
            const result = await GeminiService.getKnowledgeAnswer(question, context);
            setAnswer(result);
        } catch (error) {
            setAnswer(`Sorry, I encountered an error while trying to answer your question. ${error instanceof Error ? error.message : ''}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const suggestedQuestions = [
        "What is the RATSe framework?",
        "Summarize the NIST AI Risk Management Framework.",
        "Compare the AI regulations in Canada and Brazil.",
        "What are 'Datasheets for Datasets'?",
    ];

    const ResourceCard: React.FC<{ resource: { url: string; title: string; region?: string; category?: string; desc: string; } }> = ({ resource }) => (
         <a href={resource.url} target="_blank" rel="noopener noreferrer" className="block p-4 bg-slate-700 border border-slate-600 rounded-lg hover:bg-slate-600 transition-all">
              <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-emerald-400 mt-1 flex-1 pr-2">{resource.title}</h3>
                  <span className="text-xs font-semibold bg-slate-600 text-sky-300 px-2 py-1 rounded-full whitespace-nowrap">{resource.region || resource.category}</span>
            </div>
              <p className="text-gray-300 mt-2">{resource.desc}</p>
         </a>
    );

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Knowledge Q&A" />
            <div className="flex-grow overflow-y-auto p-4 md:p-6">
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 mb-6">
                    <h2 className="text-lg font-semibold text-gray-200 mb-2">Ask a question about AI Governance & Ethics</h2>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleAskQuestion(query)}
                            className="flex-grow rounded-lg p-3 bg-slate-700 text-gray-200 border border-slate-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="e.g., What are the key principles of the NIST framework?"
                            disabled={isLoading}
                        />
                        <button onClick={() => handleAskQuestion(query)} className="px-6 py-3 bg-emerald-500 text-white rounded-lg font-semibold shadow-md hover:bg-emerald-600 transition-colors disabled:opacity-50" disabled={isLoading || !query.trim()}>
                            {isLoading ? 'Asking...' : 'Ask'}
                        </button>
                    </div>
                     <div className="mt-4 flex flex-wrap gap-2">
                        {suggestedQuestions.map(q => (
                            <button key={q} onClick={() => handleAskQuestion(q)} className="px-3 py-1 bg-slate-700 text-sky-300 text-xs rounded-full hover:bg-slate-600 transition-colors" disabled={isLoading}>
                                {q}
                            </button>
                        ))}
                    </div>
                </div>

                {(isLoading || answer) && (
                    <div className="bg-slate-900 rounded-xl border border-slate-700 p-4">
                        {isLoading && <LoadingDots />}
                        {answer && <div className="text-gray-300">{renderMarkdown(answer)}</div>}
                    </div>
                )}


                <h2 className="text-2xl font-bold text-gray-100 mt-8 mb-4 border-b border-slate-700 pb-2">Browse the Library</h2>
                
                {categoryOrder.map(category => (
                    resourcesByCategory[category] && (
                        <div key={category}>
                            <h3 className="text-xl font-bold text-gray-200 mt-8 mb-4">{category}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {resourcesByCategory[category].map((res, i) => <ResourceCard key={`${category}-${i}`} resource={res} />)}
                            </div>
                        </div>
                    )
                ))}
            </div>
        </div>
    );
};

export default KnowledgeCenterComponent;
