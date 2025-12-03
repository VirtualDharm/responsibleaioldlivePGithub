

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, DeepDiveSummary, RATSeScore, StructuredResponseData } from '../../types';
import * as GeminiService from '../../services/gemini';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { renderMarkdown } from '../../utils/markdown';
import { SectorButtons } from './SectorButtons';
import { StructuredResponse } from './StructuredResponse';
import { DeepDiveSummaryModal } from './DeepDiveSummaryModal';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { createFallbackRATSeScore } from '../../utils/score';

interface ChatComponentProps { 
    initialChatMessage: string;
    setInitialChatMessage: (message: string) => void;
    onSetChatReport: (report: string) => void;
}
const ChatComponent: React.FC<ChatComponentProps> = ({ initialChatMessage, setInitialChatMessage, onSetChatReport }) => {
    const [onboardingStep, setOnboardingStep] = useState(0);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deepDiveSummary, setDeepDiveSummary] = useState<DeepDiveSummary | null>(null);
    const chatMessagesRef = useRef<HTMLDivElement>(null);

    const sendMessage = async (message: string, currentHistory: ChatMessage[]) => {
        if (isLoading || !message.trim()) return;
        setIsLoading(true);
        const newUserMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
        const updatedHistory = [...currentHistory, newUserMessage];
        setChatHistory(updatedHistory);
        setUserInput('');
        try {
            const historyForApi = updatedHistory.map(msg => ({ role: msg.role, parts: msg.role === 'model' && msg.content ? [{ text: JSON.stringify(msg.content) }] : msg.parts! }));
            const structuredResponse = await GeminiService.getChatResponse(historyForApi);
            setChatHistory(prev => [...prev, { role: 'model', content: structuredResponse }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { role: 'model', parts: [{ text: "An error occurred. Please try again." }] }]);
        } finally { setIsLoading(false); }
    };

    const handleDeepDiveSummary = async () => {
        if (isLoading || chatHistory.length <= 1) return;
        setIsLoading(true);
        setDeepDiveSummary(null);
        try {
            const fullConversation = chatHistory.map(msg => {
                if (msg.role === 'user') return `User: ${msg.parts![0].text}`;
                if (msg.content) return `Assistant: ${msg.content.title} - ${msg.content.summary}`;
                return `Assistant: ${msg.parts![0].text}`;
            }).join('\n\n');

            const summaryPrompt = `
                You are a "Responsible AI Analyst". Based on the following conversation, conduct a "Preliminary RATSe Assessment".
                Your response MUST be a JSON object with two keys: "score" and "report".
                - The "score" key must contain a JSON object with a key for each of the 6 RATSe pillars (Responsible, Accountable, Transparent, Safe, EthicalAndEquitable, Environmental), each containing two sub-keys: "level" (a number from 1-3) and "reasoning" (a brief string explaining the score).
                - The "report" key must contain a detailed markdown string. For each pillar, provide: a summary of the discussion, identified risks or gaps, and actionable next steps.
                Conversation: ${fullConversation}
            `;
            
            const parsedResult = await GeminiService.getChatSummary(summaryPrompt);
            setDeepDiveSummary(parsedResult);
            onSetChatReport(parsedResult.report);
            setIsModalOpen(true);
        } catch (error) {
            const fallbackScore = createFallbackRATSeScore("Error generating summary.");
            setDeepDiveSummary({ score: fallbackScore, report: `An error occurred while generating the summary. ${error instanceof Error ? error.message : ''}` });
            setIsModalOpen(true);
        } finally { setIsLoading(false); }
    };

    const handleExportChat = (format: 'md' | 'txt') => {
        const formattedHistory = chatHistory.map(msg => {
            if (msg.role === 'user') {
                return `**User:**\n\n> ${msg.parts![0].text}`;
            }
            // Model message
            let modelContent = '';
            if (msg.content) { // Structured response
                modelContent = `### ${msg.content.title} ${msg.content.emoji}\n\n**Summary:** ${msg.content.summary}\n\n${msg.content.sections.map(s => `**${s.heading}**\n${s.text}`).join('\n\n')}\n\n*Guiding Question: ${msg.content.question}*`;
            } else { // Simple text response
                modelContent = msg.parts![0].text;
            }
            return `**Assistant:**\n\n${modelContent}`;
        }).join('\n\n---\n\n');

        if (format === 'md') {
            handleDownload(formattedHistory, 'responsible-ai-chat.md');
        } else {
            handleDownloadText(formattedHistory, 'responsible-ai-chat.txt');
        }
    };

    useEffect(() => {
        if (initialChatMessage) {
            const userMessageText = `I've just completed a risk assessment for my project. Here is the blueprint. Based on this, what are the most critical risks I should focus on first, and what would be a good next step?\n\n${initialChatMessage}`;
            sendMessage(userMessageText, []);
            setOnboardingStep(2);
            setInitialChatMessage('');
        } else if (chatHistory.length === 0) {
            setChatHistory([{ role: 'model', parts: [{ text: "Greetings! I'm the Responsible AI Assistant. Ready to explore the ethical side of your project?" }] }]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialChatMessage]);

    useEffect(() => { if (chatMessagesRef.current) { chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight; } }, [chatHistory]);

    const handleStart = () => { setOnboardingStep(1); setChatHistory([{ role: 'model', parts: [{ text: "Great! To give you the best guidance, could you tell me which sector your project is in?" }] }]); };
    const handleSectorSelect = (sector: string) => { setOnboardingStep(2); sendMessage(`My project is in the ${sector} sector.`, chatHistory); };
    const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(userInput, chatHistory); } };
    
    return (
      <div className="flex flex-col h-full">
          <AppHeader title="Responsible AI Chat" ratsPowered={true} />
          <div ref={chatMessagesRef} className="flex-grow overflow-y-auto p-4 md:p-6 flex flex-col gap-4">
              {chatHistory.map((msg, index) => {
                  if (msg.role === 'user') return <div key={index} className="max-w-[85%] p-4 rounded-xl shadow-sm self-end bg-sky-600 text-white rounded-br-none"><p>{msg.parts![0].text}</p></div>;
                  if (msg.content) return <StructuredResponse key={index} content={msg.content} />;
                  return <div key={index} className="max-w-[85%] p-4 rounded-xl shadow-sm self-start bg-slate-700 text-gray-300 rounded-bl-none">{renderMarkdown(msg.parts![0].text)}</div>;
              })}
              {isLoading && <LoadingDots />}
              {onboardingStep === 0 && <div className="flex justify-center mt-4"><button onClick={handleStart} className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:bg-emerald-600">Let's Get Started</button></div>}
              {onboardingStep === 1 && !isLoading && <SectorButtons onSelect={handleSectorSelect} />}
          </div>
          {onboardingStep === 2 && (
              <div className="input-area border-t border-slate-700 p-4 bg-slate-800 flex items-center gap-4">
                  <div className="relative flex-grow">
                      <textarea id="user-input" className="w-full rounded-xl bg-slate-700 text-gray-200 border border-slate-600 p-3 pr-12 resize-none outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Describe your AI project..." rows={1} value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={handleKeyDown} disabled={isLoading}></textarea>
                      <button onClick={() => sendMessage(userInput, chatHistory)} disabled={isLoading || !userInput.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-500 text-white p-2 rounded-lg font-semibold shadow-md hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed" title="Send Message">
                          {isLoading ? <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>}
                      </button>
                  </div>
                  <div className="flex flex-col gap-1">
                      <button onClick={() => handleExportChat('md')} disabled={isLoading || chatHistory.length <= 1} className="px-3 py-1 bg-slate-600 text-white text-xs rounded-lg font-semibold shadow-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">
                          Export .md
                      </button>
                      <button onClick={() => handleExportChat('txt')} disabled={isLoading || chatHistory.length <= 1} className="px-3 py-1 bg-slate-600 text-white text-xs rounded-lg font-semibold shadow-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed">
                          Export .txt
                      </button>
                  </div>
                  <button onClick={handleDeepDiveSummary} disabled={isLoading || chatHistory.length <= 1} className="px-4 py-2 bg-sky-600 text-white rounded-xl font-semibold shadow-md hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">
                      Deep Dive
                  </button>
              </div>
          )}
          {isModalOpen && <DeepDiveSummaryModal summary={deepDiveSummary} onClose={() => setIsModalOpen(false)} />}
      </div>
  );
};

export default ChatComponent;