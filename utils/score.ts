
import { RATSeScore, RATSePillars } from '../types';
import { PILLAR_CONFIG } from '../constants/pillars';

export const createFallbackRATSeScore = (reasoning: string = "Error"): RATSeScore => {
    const pillars = {} as Partial<RATSePillars>;
    for (const pillar of PILLAR_CONFIG) {
        pillars[pillar.key] = { level: 1, reasoning };
    }
    return {
        overallMaturityLevel: 'Foundational',
        performanceIndex: 0,
        evidenceAssuranceLevel: 'C',
        pillars: pillars as RATSePillars
    };
};
