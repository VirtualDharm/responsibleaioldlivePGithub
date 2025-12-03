
import React, { useState } from 'react';
import { StructuredResponseData } from '../../types';

export const StructuredResponse: React.FC<{ content: StructuredResponseData }> = ({ content }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    return (
        <div className="bg-slate-700 text-white rounded-xl rounded-bl-none p-4 shadow-lg self-start w-full max-w-[85%] md:max-w-[75%]">
            <div className="flex items-start gap-3">
                <span className="text-4xl mt-1">{content.emoji}</span>
                <div className="flex-grow">
                    <h3 className="font-bold text-lg text-gray-100">{content.title}</h3>
                    <p className="text-yellow-300 text-sm mt-1">{content.summary}</p>
                </div>
            </div>
            <div className="mt-4 border-t border-slate-600 pt-4">
                {content.sections.slice(0, isExpanded ? content.sections.length : 1).map((section, index) => (
                    <div key={index} className="mb-4 last:mb-0">
                        <p className="font-semibold text-sm text-gray-400">{section.heading}</p>
                        <p className="text-sm mt-1 leading-relaxed text-gray-300">{section.text}</p>
                    </div>
                ))}
                {content.sections.length > 1 && (
                    <button onClick={() => setIsExpanded(!isExpanded)} className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold mt-2 transition-colors duration-200">
                        {isExpanded ? 'Show less' : `Show ${content.sections.length - 1} more...`}
                    </button>
                )}
                <p className="text-emerald-400 font-semibold text-sm mt-4">{content.question}</p>
            </div>
        </div>
    );
};
