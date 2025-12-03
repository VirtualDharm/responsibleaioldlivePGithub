
import { RATSePillars } from '../types';

export const PILLAR_CONFIG: { key: keyof RATSePillars; label: string; }[] = [
    { key: 'Responsible', label: 'Responsible' },
    { key: 'Accountable', label: 'Accountable' },
    { key: 'Transparent', label: 'Transparent' },
    { key: 'Safe', label: 'Safe' },
    { key: 'EthicalAndEquitable', label: 'Ethical & Equitable' },
    { key: 'Environmental', label: 'Environmental' },
];

export const getPillarLabel = (key: string): string => {
    const config = PILLAR_CONFIG.find(p => p.key === key);
    return config ? config.label : key;
};
