
import React, { useState, useEffect } from 'react';
import { ActiveComponent } from './types';
import { Nav } from './components/navigation/Nav';
import { ReportProvider, useReports } from './contexts/ReportContext';

import HomeComponent from './features/home/HomeComponent';
import ChatComponent from './features/chat/ChatComponent';
import CodeAnalysisComponent from './features/analysis/CodeAnalysisComponent';
import ResponsibleCodeGenerator from './features/generator/ResponsibleCodeGenerator';
import RiskAssessorComponent from './features/assessor/RiskAssessorComponent';
import DocumentationGeneratorComponent from './features/docs/DocumentationGeneratorComponent';
import ScholarComponent from './features/scholar/ScholarComponent';
import KnowledgeCenterComponent from './features/knowledge/KnowledgeCenterComponent';
import AboutComponent from './features/about/AboutComponent';
import DataProfilerComponent from './features/profiler/DataProfilerComponent';
import { LoadingDots } from './components/shared/LoadingDots';
import AppFooter from './components/shared/AppFooter';


const AppContent: React.FC = () => {
    const [activeComponent, setActiveComponent] = useState<ActiveComponent>('home');
    const [initialChatMessage, setInitialChatMessage] = useState('');
    const [authReady, setAuthReady] = useState(!window.firebaseAuth);
    const [userId, setUserId] = useState<string | null>(null);
    const { setAssessorReport, setChatReport, setDocReport, assessorReport, chatReport, docReport } = useReports();

    const handleSendAssessorToChat = (report: string) => {
        setInitialChatMessage(report);
        setActiveComponent('chat');
    };
    
    useEffect(() => {
        if (!window.firebaseAuth) {
            console.log("Firebase not initialized, running in offline mode.");
            return;
        }

        const { firebaseAuth, onFirebaseAuthStateChanged, firebaseSignIn } = window;
        const unsubscribe = onFirebaseAuthStateChanged(firebaseAuth, (user: any) => {
            if (user) {
                setUserId(user.uid);
            } else {
                setUserId(null);
            }
            setAuthReady(true);
        });

        firebaseSignIn();
        return () => unsubscribe();
    }, []);


    const renderComponent = () => {
        if (!authReady) {
            return (
                <div className="flex items-center justify-center h-full bg-slate-800">
                    <LoadingDots />
                </div>
            );
        }

        switch (activeComponent) {
            case 'home': return <HomeComponent setActiveComponent={setActiveComponent} />;
            case 'chat': return <ChatComponent initialChatMessage={initialChatMessage} setInitialChatMessage={setInitialChatMessage} onSetChatReport={setChatReport} />;
            case 'analysis': return <CodeAnalysisComponent assessorReport={assessorReport} chatReport={chatReport} docReport={docReport} />;
            case 'generator': return <ResponsibleCodeGenerator assessorReport={assessorReport} chatReport={chatReport} docReport={docReport} />;
            case 'assessor': return <RiskAssessorComponent onSendToChat={handleSendAssessorToChat} onSetAssessorReport={setAssessorReport} />;
            case 'docs': return <DocumentationGeneratorComponent onSetDocReport={setDocReport} />;
            case 'scholar': return <ScholarComponent />;
            case 'knowledge': return <KnowledgeCenterComponent />;
            case 'profiler': return <DataProfilerComponent />;
            case 'about': return <AboutComponent />;
            default: return <HomeComponent setActiveComponent={setActiveComponent} />;
        }
    };
    
    return (
      <div className="bg-slate-900 flex items-center justify-center min-h-screen font-sans">
        <div className="w-full max-w-6xl mx-auto bg-slate-800 rounded-none md:rounded-3xl shadow-2xl">
          <div className="flex flex-col md:flex-row  h-[100dvh] md:h-[90vh] overflow-hidden">
            <Nav activeComponent={activeComponent} setActiveComponent={setActiveComponent} />
            <div className="flex-1 flex flex-col overflow-hidden">
              <main className="flex-1 flex flex-col overflow-y-auto">
                {renderComponent()}
              </main>
            </div>
          </div>
          <div className="flex flex-col">
            <AppFooter />
          </div>
        </div>
      </div>
    );
};


const App: React.FC = () => {
  return (
    <ReportProvider>
      <AppContent />
    </ReportProvider>
  )
}

export default App;
