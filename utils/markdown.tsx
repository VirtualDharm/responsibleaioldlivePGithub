
import React from 'react';
import { CodeBlock } from '../components/shared/CodeBlock';

export const renderMarkdown = (markdown: string): React.ReactElement[] => {
    if (!markdown) return [];
    
    const processLineFormatting = (line: string): string => {
        let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-emerald-400 font-semibold">$1</strong>');
        processed = processed.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:underline">$1</a>');
        processed = processed.replace(/`(.*?)`/g, '<code class="bg-slate-700 text-red-400 px-1 py-0.5 rounded">$1</code>');
        return window.DOMPurify.sanitize(processed);
    };

    const elements: React.ReactElement[] = [];
    let listItems: React.ReactElement[] = [];
    let keyCounter = 0;
    
    const lines = markdown.split('\n');
    let inCodeBlock = false;
    let codeContent = '';
    let codeLang = '';

    const flushList = () => {
        if (listItems.length > 0) {
            elements.push(<ul key={`ul-${keyCounter++}`} className="list-disc list-inside pl-5 my-2 space-y-1">{listItems}</ul>);
            listItems = [];
        }
    };

    lines.forEach((line) => {
        if (line.startsWith('```')) {
            flushList();
            if (inCodeBlock) {
                elements.push(<CodeBlock key={`cb-${keyCounter++}`} code={codeContent} language={codeLang} />);
                inCodeBlock = false;
                codeContent = '';
                codeLang = '';
            } else {
                inCodeBlock = true;
                codeLang = line.substring(3).trim();
            }
        } else if (inCodeBlock) {
            codeContent += line + '\n';
        } else if (line.startsWith('## ')) {
            flushList();
            elements.push(<h2 key={`h2-${keyCounter++}`} className="text-2xl font-bold mt-6 mb-3 border-b border-slate-600 pb-2 text-gray-100" dangerouslySetInnerHTML={{ __html: processLineFormatting(line.substring(3)) }} />);
        } else if (line.startsWith('### ')) {
            flushList();
            elements.push(<h3 key={`h3-${keyCounter++}`} className="text-xl font-bold mt-4 mb-2 text-gray-200" dangerouslySetInnerHTML={{ __html: processLineFormatting(line.substring(4)) }} />);
        } else if (line.startsWith('* ') || line.startsWith('- ')) {
            listItems.push(<li key={`li-${keyCounter++}`} className="text-gray-300" dangerouslySetInnerHTML={{ __html: processLineFormatting(line.substring(2).trim()) }} />);
        } else if (line.trim() === '') {
            flushList();
        } else {
            flushList();
            elements.push(<p key={`p-${keyCounter++}`} className="text-gray-300 leading-relaxed my-2" dangerouslySetInnerHTML={{ __html: processLineFormatting(line) }} />);
        }
    });

    flushList(); // Flush any remaining list items
    if (inCodeBlock) { // Handle unclosed code block at end of file
        elements.push(<CodeBlock key={`cb-${keyCounter++}`} code={codeContent} language={codeLang} />);
    }
    
    return elements;
};
