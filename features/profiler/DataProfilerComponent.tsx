

import React, { useState, useRef } from 'react';
import { AppHeader } from '../../components/shared/AppHeader';
import { LoadingDots } from '../../components/shared/LoadingDots';
import { RATSeScoreComponent } from '../../components/shared/RATSeScoreComponent';
import { renderMarkdown } from '../../utils/markdown';
import { handleDownload, handleDownloadText } from '../../utils/download';
import { RadarChart } from '../../components/shared/RadarChart';
import { handleScreenshot } from '../../utils/screenshot';
import * as GeminiService from '../../services/gemini';
import { RATSeScore } from '../../types';
import { createFallbackRATSeScore } from '../../utils/score';

interface ColumnStats {
    name: string;
    type: string;
    missingCount: number;
    missingPct: number;
    uniqueCount: number;
    valueCounts?: { [key: string]: number }; // Only for categorical
}

interface DatasetProfile {
    rowCount: number;
    colCount: number;
    columns: ColumnStats[];
}

const DataProfilerComponent: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [profile, setProfile] = useState<DatasetProfile | null>(null);
    const [isParsing, setIsParsing] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ score: RATSeScore; report: string; } | null>(null);
    const summaryRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setProfile(null);
            setAnalysisResult(null);
        }
    };

    const parseFile = () => {
        if (!file || !window.Papa) return;
        setIsParsing(true);
        
        window.Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results: any) => {
                const rows = results.data;
                const rowCount = rows.length;
                const fields = results.meta.fields || [];
                const colCount = fields.length;

                const columns: ColumnStats[] = fields.map((col: string) => {
                    let missing = 0;
                    const values: string[] = [];
                    const typeSet = new Set<string>();

                    rows.forEach((row: any) => {
                        const val = row[col];
                        if (val === undefined || val === null || val === '') {
                            missing++;
                        } else {
                            values.push(val);
                            if (!isNaN(Number(val))) typeSet.add('number');
                            else typeSet.add('string');
                        }
                    });

                    const type = typeSet.has('string') ? 'string' : 'number';
                    const uniqueCount = new Set(values).size;
                    let valueCounts: { [key: string]: number } | undefined;

                    // If categorical (string) and low cardinality, calculate distribution
                    if (type === 'string' && uniqueCount <= 20) {
                        valueCounts = {};
                        values.forEach(v => {
                            valueCounts![v] = (valueCounts![v] || 0) + 1;
                        });
                    }

                    return {
                        name: col,
                        type,
                        missingCount: missing,
                        missingPct: Math.round((missing / rowCount) * 100),
                        uniqueCount,
                        valueCounts
                    };
                });

                setProfile({ rowCount, colCount, columns });
                setIsParsing(false);
            },
            error: (err: any) => {
                console.error(err);
                setIsParsing(false);
            }
        });
    };

    const analyzeWithAI = async () => {
        if (!profile) return;
        setIsAnalyzing(true);
        
        // Convert profile to a privacy-safe summary string
        const summary = `
        **Dataset Summary:**
        - Rows: ${profile.rowCount}
        - Columns: ${profile.colCount}
        
        **Column Statistics:**
        ${profile.columns.map(c => `
        - **${c.name}** (${c.type}): ${c.missingPct}% missing. ${c.uniqueCount} unique values.
          ${c.valueCounts ? `Distribution: ${JSON.stringify(c.valueCounts)}` : ''}
        `).join('\n')}
        `;

        try {
            const result = await GeminiService.getDataProfileAnalysis(summary);
            setAnalysisResult(result);
        } catch (error) {
            const fallback = createFallbackRATSeScore("Error analyzing data profile.");
            setAnalysisResult({ score: fallback, report: `Error: ${error instanceof Error ? error.message : String(error)}` });
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <AppHeader title="Client-Side Data Profiler" ratsPowered={true} />
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto">
                {!profile && !analysisResult && (
                    <div className="flex flex-col items-center justify-center h-full space-y-6">
                        <div className="bg-slate-700 p-8 rounded-2xl border-2 border-dashed border-slate-500 text-center max-w-lg w-full">
                            <svg className="w-16 h-16 text-emerald-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            <h2 className="text-xl font-bold text-gray-100">Upload Your Dataset (CSV)</h2>
                            <p className="text-gray-400 mt-2 text-sm">
                                Your data is processed <strong>locally in your browser</strong>. 
                                Only statistical metadata (shape, missing values, class balance) is sent to the AI for risk analysis.
                            </p>
                            <input 
                                type="file" 
                                accept=".csv" 
                                onChange={handleFileChange} 
                                ref={fileInputRef}
                                className="hidden" 
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()} 
                                className="mt-6 px-6 py-2 bg-emerald-500 text-white rounded-lg font-semibold hover:bg-emerald-600 transition-colors"
                            >
                                Select CSV File
                            </button>
                            {file && <p className="mt-4 text-emerald-400 font-semibold">{file.name}</p>}
                        </div>
                        {file && (
                            <button onClick={parseFile} disabled={isParsing} className="px-8 py-3 bg-sky-600 text-white rounded-xl font-bold shadow-lg hover:bg-sky-700 disabled:opacity-50">
                                {isParsing ? 'Parsing...' : 'Run Data Health Check'}
                            </button>
                        )}
                    </div>
                )}

                {profile && !analysisResult && (
                    <div className="max-w-4xl mx-auto w-full space-y-6">
                        <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
                            <div>
                                <h2 className="text-xl font-bold text-gray-100">Data Health Summary</h2>
                                <p className="text-gray-400 text-sm">{file?.name} • {profile.rowCount} Rows • {profile.colCount} Columns</p>
                            </div>
                            <button onClick={analyzeWithAI} disabled={isAnalyzing} className="px-6 py-2 bg-emerald-500 text-white rounded-lg font-bold shadow-md hover:bg-emerald-600 disabled:opacity-50 flex items-center gap-2">
                                {isAnalyzing ? 'Analyzing...' : <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                                    Generate Risk Report
                                </>}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {profile.columns.map(col => (
                                <div key={col.name} className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-gray-200 truncate" title={col.name}>{col.name}</h3>
                                        <span className={`text-xs px-2 py-0.5 rounded ${col.type === 'number' ? 'bg-blue-900 text-blue-300' : 'bg-purple-900 text-purple-300'}`}>{col.type}</span>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between text-gray-400">
                                            <span>Missing:</span>
                                            <span className={col.missingPct > 5 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{col.missingPct}% ({col.missingCount})</span>
                                        </div>
                                        <div className="flex justify-between text-gray-400">
                                            <span>Unique:</span>
                                            <span>{col.uniqueCount}</span>
                                        </div>
                                        {col.valueCounts && (
                                            <div className="mt-2 pt-2 border-t border-slate-700">
                                                <p className="text-xs font-semibold text-gray-500 mb-1">Distribution:</p>
                                                {Object.entries(col.valueCounts).slice(0, 3).map(([val, count]) => (
                                                    <div key={val} className="flex justify-between text-xs text-gray-300">
                                                        <span className="truncate max-w-[100px]">{val}</span>
                                                        <span>{Math.round((count / profile.rowCount) * 100)}%</span>
                                                    </div>
                                                ))}
                                                {Object.keys(col.valueCounts).length > 3 && <p className="text-xs text-gray-500 italic">...and {Object.keys(col.valueCounts).length - 3} more</p>}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {analysisResult && (
                    <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                        <div className="w-full md:w-1/3 flex flex-col gap-4">
                            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                                <h3 className="font-bold text-gray-100 mb-2">Dataset Metadata</h3>
                                <ul className="text-sm text-gray-400 space-y-1">
                                    <li>Rows: {profile?.rowCount}</li>
                                    <li>Columns: {profile?.colCount}</li>
                                </ul>
                                <button onClick={() => { setAnalysisResult(null); setProfile(null); setFile(null); }} className="mt-4 text-xs text-sky-400 hover:text-sky-300 underline">Upload Different File</button>
                            </div>
                            <div ref={summaryRef} className="space-y-4 bg-slate-900 p-2 rounded-xl">
                                <RATSeScoreComponent score={analysisResult.score} />
                                <RadarChart score={analysisResult.score} />
                            </div>
                        </div>
                        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-700 flex flex-col">
                            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                                <h2 className="font-semibold text-gray-300">Data Risk Audit Report</h2>
                                <div className="flex gap-2">
                                    <button onClick={() => handleScreenshot(summaryRef)} className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-gray-300" title="Screenshot Score">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    </button>
                                    <button onClick={() => handleDownloadText(analysisResult.report, 'data-risk-report.txt')} className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-gray-300" title="Download .txt">
                                         <span className="font-bold text-xs">TXT</span>
                                    </button>
                                    <button onClick={() => handleDownload(analysisResult.report, 'data-risk-report.md')} className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-gray-300" title="Download .md">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    </button>
                                </div>
                            </div>
                            <div className="flex-grow overflow-y-auto p-4">
                                {renderMarkdown(analysisResult.report)}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataProfilerComponent;