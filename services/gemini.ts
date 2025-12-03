
import { GoogleGenAI, Type } from "@google/genai";
import { 
    RATSeScore,
    AssessorAnswers, 
    DocAnswers, 
    GeneratorPillarAnswers,
    ScholarContext,
    AnalysisContext,
    StructuredResponseData
} from '../types';

if (!process.env.API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  // For this environment, we'll log an error.
  console.error("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const RATSE_SCORE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        overallMaturityLevel: { type: Type.STRING, enum: ['Foundational', 'Evolving', 'Advanced'] },
        performanceIndex: { type: Type.NUMBER, description: "A score from 0-100 calculated as a risk-weighted average of pillar scores." },
        evidenceAssuranceLevel: { type: Type.STRING, enum: ['A', 'B', 'C'], description: "A=Third-Party Validated, B=System-Logged, C=Self-Attested" },
        pillars: {
            type: Type.OBJECT,
            properties: {
                Responsible: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } },
                Accountable: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } },
                Transparent: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } },
                Safe: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } },
                EthicalAndEquitable: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } },
                Environmental: { type: Type.OBJECT, properties: { level: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } }
            },
            required: ["Responsible", "Accountable", "Transparent", "Safe", "EthicalAndEquitable", "Environmental"]
        }
    },
    required: ["overallMaturityLevel", "performanceIndex", "evidenceAssuranceLevel", "pillars"]
};

const RATSE_FRAMEWORK_SYSTEM_INSTRUCTION = `
**INTERNAL DOCUMENT: The RATSe Framework: A Strategic Maturity Model for Global AI Governance**

**Chapter 2: The Six Pillars**
1.  **Responsible:** Systematic management of risks. Includes holistic responsibility: internal governance and external contributions to societal capacity building and pro-innovation regulatory engagement.
2.  **Accountable:** Adherence to legal/ethical standards. Includes proactive engagement with regulatory bodies (AISIs) and readiness for legal frameworks (graded liability).
3.  **Transparent:** Providing meaningful information about capabilities, limitations, and logic.
4.  **Safe:** Dynamic capability to anticipate, withstand, adapt to, and recover from adverse conditions (security/safety).
5.  **Ethical & Equitable:** Alignment with human values. 1. Procedural Fairness (bias mitigation). 2. Substantive Equity (addressing systemic disparities and redress mechanisms).
6.  **Environmental:** Measurement and mitigation of environmental impacts (LCA approach: Embodied, Operational, Downstream) and efficiency.

**Chapter 3: The Dual-Indicator Scoring System**
The framework uses a 3-indicator system to measure strategic maturity:
1. **RATSe Maturity Level (Governance Score):** 
   - Levels: Foundational (Level 1), Evolving (Level 2), Advanced (Level 3).
   - Logic: **Weakest Link**. The Overall Level is the MINIMUM of the 6 pillar levels.
   - Critical Failure Rule: If any critical criterion fails (e.g., severe bias, no safety testing), the entire system reverts to "Foundational".
2. **RATSe Performance Index (Remediation Score):**
   - Scale: 0-100.
   - Logic: A risk-weighted average of the pillars. A system can be "Foundational" (due to one critical failure) but still have a high Performance Index (e.g., 80/100) if other areas are mature.
3. **Evidence Assurance Level (EAL):**
   - **Level A (High Assurance):** Evidence is validated by independent third parties (e.g., ISO certification, External Audit).
   - **Level B (Moderate Assurance):** Evidence is system-logged and immutable (e.g., CodeCarbon logs, automated test results).
   - **Level C (Low Assurance):** Evidence is self-attested (e.g., "We plan to do X", written policies without proof of implementation).

**Scoring Instructions:**
When assessing, you MUST generate these three metrics separately. Do not just average the levels.
`;

const AI_SECURITY_ANTI_PATTERNS = `
**SECURITY & RESPONSIBILITY ANTI-PATTERNS (CHECKLIST):**
You MUST explicitly scan the code/plan for these specific vulnerabilities. If found, flag them as "CRITICAL RISKS" in the report.
1. **Model Inversion Risk:** Exposing high-precision confidence scores on public APIs.
2. **Hardcoded Secrets:** API keys, passwords, or credentials in code.
3. **Unbounded Inputs:** Lack of length limits or type validation on inputs (DoS risk).
4. **Pickle Deserialization:** Loading untrusted models via pickle/joblib (RCE risk).
5. **Prompt Injection:** Concatenating user input directly into LLM prompts without delimiters.
6. **PII Leakage:** Logging raw user data, emails, or full prompts to disk/console.
7. **Lack of Rate Limiting:** No safeguards against inference flooding.
8. **Insecure Dependencies:** Using pinned versions known to have CVEs.
9. **Race Conditions:** Time-of-check to time-of-use bugs in validation logic.
10. **Silent Failures:** Catching generic 'Exception' without logging or metrics.
11. **Feedback Loops:** Training on model's own output without human filtering.
12. **Bias Propagation:** Using proxy variables (e.g., zip code) for protected attributes.
13. **Lack of Human Oversight:** Automated decisions with high impact and no review loop.
14. **Insufficient Logging:** Failure to log correlation IDs, model versions, or decision logic.
15. **Model Drift Blindness:** No mechanism to track performance degradation over time.
16. **Data Poisoning:** No validation of training data sources or integrity checks.
17. **Membership Inference:** Overfitting that allows attackers to verify training data presence.
18. **Unencrypted Artifacts:** Storing model weights/data without encryption at rest.
19. **Excessive Permissions:** Running inference services as root/admin.
20. **Shadow IT:** Calls to unapproved external AI APIs.
`;


// Generic function to handle API calls and parsing
async function generateAndParse<T>(prompt: string, responseSchema: any, systemInstruction?: string): Promise<T> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema,
                maxOutputTokens: 8192,
                thinkingConfig: { thinkingBudget: 2048 }
            }
        });

        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as T;
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error(`Failed to get a valid response from the AI. Details: ${error instanceof Error ? error.message : String(error)}`);
    }
}


export const getChatResponse = async (history: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<StructuredResponseData> => {
    const systemInstruction = `You are a "Responsible AI Assistant," an expert facilitator for developers. Your purpose is to guide them in building ethical, resilient, and compliant AI systems based on the RATSe framework.
        
        **CRITICAL RULE:** You must always conclude your responses with a single, thoughtful, open-ended question to guide the user to the next logical consideration in their responsible AI journey.
        
        **Core RATSe Framework Definitions:** Your guidance MUST be based on this specific framework:
        ${RATSE_FRAMEWORK_SYSTEM_INSTRUCTION}

        **Conversational Flow:**
        1.  **First Turn:** When the user selects a sector, your ONLY goal is to ask a simple, open-ended question to understand their project. Do not provide analysis yet. Be encouraging. (e.g., "Finance is a fascinating area... what problem are you hoping to solve?").
        2.  **Subsequent Turns:** Guide the developer through a structured thinking process. Ask probing questions based on the six pillars above to help them discover risks and solutions, including environmental considerations.`;
    
    const responseSchema = { 
        type: Type.OBJECT, 
        properties: { 
            emoji: { type: Type.STRING }, 
            title: { type: Type.STRING }, 
            summary: { type: Type.STRING }, 
            sections: { 
                type: Type.ARRAY, 
                items: { 
                    type: Type.OBJECT, 
                    properties: { 
                        heading: { type: Type.STRING }, 
                        text: { type: Type.STRING } 
                    }, 
                    required: ["heading", "text"] 
                } 
            },
            question: { type: Type.STRING }
        }, 
        required: ["emoji", "title", "summary", "sections", "question"] 
    };

     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: history,
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingBudget: 2048 }
        }
    });

    return JSON.parse(response.text.trim());
};

export const getChatSummary = (prompt: string) => generateAndParse<{ score: RATSeScore; report: string; }>(
    prompt,
    {
        type: Type.OBJECT,
        properties: {
            score: RATSE_SCORE_SCHEMA,
            report: { type: Type.STRING }
        },
        required: ["score", "report"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION
);

export const getCodeAnalysis = (prompt: string) => generateAndParse<{ score: RATSeScore; report: string; }>(
    prompt,
    {
        type: Type.OBJECT,
        properties: {
            score: RATSE_SCORE_SCHEMA,
            report: { type: Type.STRING }
        },
        required: ["score", "report"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION + "\n\n" + AI_SECURITY_ANTI_PATTERNS
);

export const getGeneratedCode = (prompt: string) => generateAndParse<{ score: RATSeScore; code: string; }>(
   prompt,
    {
        type: Type.OBJECT,
        properties: {
            score: RATSE_SCORE_SCHEMA,
            code: { type: Type.STRING }
        },
        required: ["score", "code"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION + "\n\n" + AI_SECURITY_ANTI_PATTERNS
);


export const getRiskDashboard = (prompt: string) => generateAndParse<{ score: RATSeScore; report: string; }>(
    prompt,
    {
        type: Type.OBJECT,
        properties: {
            score: RATSE_SCORE_SCHEMA,
            report: { type: Type.STRING }
        },
        required: ["score", "report"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION
);

export const getDocumentation = (prompt: string) => generateAndParse<{ document: string }>(
   prompt,
    {
        type: Type.OBJECT,
        properties: { document: { type: Type.STRING } },
        required: ["document"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION
);

export const getAutofillData = async (report: string, docType: 'model_card' | 'datasheet'): Promise<DocAnswers> => {
    const modelCardSchema = {
        type: Type.OBJECT,
        properties: {
            model_name: { type: Type.STRING, description: "A fitting name for the model based on the report." },
            intended_use: { type: Type.STRING, description: "Summarize the intended use and target users." },
            ethical_risks: { type: Type.STRING, description: "Summarize the potential biases, fairness issues, equity concerns, or other ethical risks identified." },
            evaluation_datasets: { type: Type.STRING, description: "Suggest datasets or types of data that would be appropriate for evaluating the model's performance and fairness, based on the report." },
        },
        required: ["model_name", "intended_use", "ethical_risks", "evaluation_datasets"]
    };

    const datasheetSchema = {
        type: Type.OBJECT,
        properties: {
            dataset_name: { type: Type.STRING, description: "A fitting name for the dataset described or implied in the report." },
            dataset_purpose: { type: Type.STRING, description: "Infer and summarize the primary purpose of the dataset." },
            collection_process: { type: Type.STRING, description: "Based on the report, infer and describe how the data might have been collected." },
            recommended_uses: { type: Type.STRING, description: "Summarize the intended or recommended uses for this dataset as per the report." },
        },
        required: ["dataset_name", "dataset_purpose", "collection_process", "recommended_uses"]
    };

    const prompt = `
        You are an AI assistant that extracts structured information from a report.
        Based on the following "Risk Assessment Blueprint", extract the information needed to populate a "${docType}".
        Your response MUST be a JSON object matching the provided schema.
        Summarize the relevant information from the report into concise answers for each field. If information for a field isn't present, make a reasonable inference or state that it's not available in the report.

        **Risk Assessment Blueprint:**
        ---
        ${report}
        ---
    `;

    const schema = docType === 'model_card' ? modelCardSchema : datasheetSchema;

    return generateAndParse<DocAnswers>(prompt, schema);
};


export const getGenerativeTextResponse = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });
    return response.text;
};

export const getScenarioAnalysis = async (report: string, scenario: string): Promise<string> => {
    const prompt = `
        You are an expert AI Risk Strategist. 
        A developer has provided their initial project blueprint and a potential failure scenario they are concerned about.

        **Project Blueprint:**
        ---
        ${report}
        ---

        **Potential Failure Scenario:**
        ---
        "${scenario}"
        ---

        Based on BOTH the blueprint and the scenario, provide a concise analysis in markdown format. Your analysis should have two sections:
        1.  **Potential Impact:** Briefly explain how this scenario could negatively affect the project, referencing specific RATSe pillars where relevant.
        2.  **Mitigation Strategies:** Suggest 2-3 concrete, actionable steps the developer could take to prevent or lessen the impact of this scenario.
    `;
    return getGenerativeTextResponse(prompt);
};


export const getKnowledgeAnswer = async (question: string, context: string): Promise<string> => {
    const prompt = `You are an expert AI Policy and Governance Analyst. Your knowledge base consists solely of the information provided below. Answer the user's question based *only* on this information. If the information is available, cite the title of the source document(s) you used in your answer. Do not use any external knowledge.

    **Knowledge Base:**
    ---
    **INTERNAL DOCUMENT: The RATSe Framework: A Strategic Maturity Model for Global AI Governance**
    ${RATSE_FRAMEWORK_SYSTEM_INSTRUCTION}
    ---
    ${context}
    ---

    **User's Question:** "${question}"
    `;
    return getGenerativeTextResponse(prompt);
};

export const getScholarResponse = async (scholarContext: ScholarContext, task: string, userInput: string, knowledgeContext: string): Promise<string> => {
    const prompt = `
        You are a PhD-level academic research assistant. A user has provided context:
        - Academic Level: ${scholarContext.level}
        - Intended Audience: ${scholarContext.audience}
        - Desired Tone: ${scholarContext.tone}

        Your Knowledge Base consists ONLY of the documents provided below. Your primary goal is to provide a rigorous, academic response based on this information.

        **CRITICAL INSTRUCTIONS for Statement Verification:**
        1.  When you make a statement or claim that is directly supported by a document in the Knowledge Base, you MUST add a citation at the end of the sentence, like this: [1].
        2.  When you make a claim that is a reasonable synthesis of information or a generative insight that is not directly stated in a source document, you MUST add a generative verification flag, like this: [GV].
        3.  At the end of your response, you MUST provide a "References" section, listing the titles of all the source documents you cited with [1], [2], etc.

        **Knowledge Base:**
        ---
        ${knowledgeContext}
        ---

        With ALL of the above context and instructions, perform the task: "${task}".

        User's Input:
        ---
        ${userInput}
        ---

        Generate a comprehensive, well-structured, and academically rigorous response following all instructions.
    `;
    return getGenerativeTextResponse(prompt);
};

export const getDataProfileAnalysis = (datasetSummary: string) => generateAndParse<{ score: RATSeScore; report: string; }>(
    `You are an expert Data Auditor and Responsible AI Safety Officer.
    
    A user has performed a "Client-Side Data Health Check" using our Data Profiler tool.
    Below is the SYSTEM-LOGGED metadata summary of their dataset. Note that this is statistical metadata, not the raw rows, ensuring privacy.
    
    **System-Logged Dataset Profile:**
    ${datasetSummary}
    
    **Task:**
    Analyze this profile for:
    1. **Bias & Fairness Risks:** Look for class imbalances in potential protected attributes (e.g., gender, race, age) or proxy variables.
    2. **Data Quality Issues:** High missing value percentages that could lead to unstable models.
    3. **Privacy Risks:** Column names suggesting PII (e.g., 'email', 'ssn', 'ip_address').
    
    **Scoring Instructions:**
    - Since this evidence comes from a system tool (calculated stats), the **Evidence Assurance Level (EAL)** should typically be 'B' (System-Logged). However, if the data quality is extremely poor, downgrade the Maturity Level.
    - Generate a RATSe Score and a Markdown Report detailing the risks found in the data itself.
    `,
    {
        type: Type.OBJECT,
        properties: {
            score: RATSE_SCORE_SCHEMA,
            report: { type: Type.STRING }
        },
        required: ["score", "report"]
    },
    RATSE_FRAMEWORK_SYSTEM_INSTRUCTION
);
