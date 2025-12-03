
import React from 'react';

interface InfoModalProps {
    onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div className="bg-slate-800 p-8 rounded-lg shadow-xl w-full max-w-2xl border border-slate-700">
            <div className="flex justify-between items-start">
                <h2 className="text-2xl font-bold text-gray-100 mb-4">About & Disclaimers</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            <div className="space-y-4 text-sm">
                <p className="text-yellow-400 italic">Created by Dr. Sharad Maheshwari, imagingsimplified@gmail.com</p>
                <div className="p-4 bg-slate-700 rounded-lg">
                    <h3 className="font-bold text-yellow-400">Beta & Privacy Notice</h3>
                    <p className="text-gray-300 mt-1">This is a beta version of the Responsible AI Suite. To protect your privacy and intellectual property, this application does not save or store any of your chat conversations, code submitted for analysis, or code generation requests.</p>
                </div>
                <div className="p-4 bg-slate-700 rounded-lg">
                    <h3 className="font-bold text-yellow-400">AI-Generated Content Disclaimer</h3>
                    <p className="text-gray-300 mt-1">This content is AI-generated and may contain inaccuracies or errors. The information provided is for guidance purposes only and is not a substitute for professional advice. Please independently verify all critical information before use. Your use of this tool constitutes acceptance of these terms.</p>
                </div>
            </div>
        </div>
    </div>
);
