
import React, { createContext, useState, useContext, ReactNode } from 'react';

interface ReportContextType {
    assessorReport: string | null;
    setAssessorReport: (report: string | null) => void;
    chatReport: string | null;
    setChatReport: (report: string | null) => void;
    docReport: string | null;
    setDocReport: (report: string | null) => void;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const ReportProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [assessorReport, setAssessorReport] = useState<string | null>(null);
    const [chatReport, setChatReport] = useState<string | null>(null);
    const [docReport, setDocReport] = useState<string | null>(null);

    return (
        <ReportContext.Provider value={{ assessorReport, setAssessorReport, chatReport, setChatReport, docReport, setDocReport }}>
            {children}
        </ReportContext.Provider>
    );
};

export const useReports = (): ReportContextType => {
    const context = useContext(ReportContext);
    if (context === undefined) {
        throw new Error('useReports must be used within a ReportProvider');
    }
    return context;
};
