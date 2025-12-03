
export type ActiveComponent = 'home' | 'chat' | 'analysis' | 'generator' | 'assessor' | 'docs' | 'scholar' | 'knowledge' | 'about' | 'profiler';

export interface RATSePillarScore {
    level: number;
    reasoning: string;
}

export interface RATSePillars {
    Responsible: RATSePillarScore;
    Accountable: RATSePillarScore;
    Transparent: RATSePillarScore;
    Safe: RATSePillarScore;
    EthicalAndEquitable: RATSePillarScore;
    Environmental: RATSePillarScore;
}

export interface RATSeScore {
    overallMaturityLevel: 'Foundational' | 'Evolving' | 'Advanced';
    performanceIndex: number;
    evidenceAssuranceLevel: 'A' | 'B' | 'C';
    pillars: RATSePillars;
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts?: { text: string }[];
    content?: StructuredResponseData;
}

export interface StructuredResponseData {
    emoji: string;
    title: string;
    summary: string;
    sections: { heading: string; text: string }[];
    question: string;
}

export interface DeepDiveSummary {
    score: RATSeScore;
    report: string;
}

export interface AnalysisResult {
    score: RATSeScore;
    report: string;
}

export interface GenerationResult {
    score: RATSeScore;
    code: string;
}

export interface DashboardData {
    score: RATSeScore;
    report: string;
    answers: AssessorAnswers;
}

export interface AssessorAnswers {
    govern_purpose: string;
    govern_users: string;
    govern_accountability: string;
    map_risks: string[];
    map_outcome: string;
    measure_accuracy: string;
    measure_fairness: string;
    manage_mitigation: string;
    manage_monitoring: string;
    manage_efficiency: string;
}

export interface DocAnswers {
    [key: string]: string;
}

export interface ScholarContext {
    level: string;
    audience: string;
    tone: string;
}

export interface AnalysisContext {
    func: string;
    dataSensitivity: string;
    concern: string;
}

export interface GeneratorPillarAnswers {
    safety: string;
    privacy: string;
    transparency: string;
    ethicalAndEquitable: string;
    accountability: string;
    environmental: string;
}