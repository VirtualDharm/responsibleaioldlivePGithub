
import React from 'react';
import { RATSeScore } from '../../types';
import { PILLAR_CONFIG } from '../../constants/pillars';

interface RadarChartProps {
    score?: RATSeScore | null;
}

export const RadarChart: React.FC<RadarChartProps> = ({ score }) => {
    if (!score || !score.pillars) return null;

    const size = 280; // Increased size for better visibility
    const center = size / 2;
    const radius = size * 0.35;
    const levels = 3;

    const pillars = PILLAR_CONFIG;
    const pillarCount = pillars.length;

    const points: { x: number; y: number }[] = pillars.map((pillarInfo, i) => {
        const value = score.pillars[pillarInfo.key]?.level || 0;
        const angle = (Math.PI / 2) - (2 * Math.PI * i) / pillarCount;
        const pointRadius = (value / levels) * radius;
        return {
            x: center + pointRadius * Math.cos(angle),
            y: center - pointRadius * Math.sin(angle),
        };
    });

    const pointString = points.map(p => `${p.x},${p.y}`).join(' ');

    const renderGrid = () => {
        const gridLines = [];
        for (let i = 1; i <= levels; i++) {
            const levelRadius = (i / levels) * radius;
            const gridPoints = pillars.map((_, j) => {
                const angle = (Math.PI / 2) - (2 * Math.PI * j) / pillarCount;
                return `${center + levelRadius * Math.cos(angle)},${center - levelRadius * Math.sin(angle)}`;
            }).join(' ');
            gridLines.push(<polygon key={`grid-${i}`} points={gridPoints} fill="none" stroke="#475569" strokeWidth="0.5" />);
        }
        pillars.forEach((_, i) => {
            const angle = (Math.PI / 2) - (2 * Math.PI * i) / pillarCount;
            gridLines.push(
                <line
                    key={`spoke-${i}`}
                    x1={center}
                    y1={center}
                    x2={center + radius * Math.cos(angle)}
                    y2={center - radius * Math.sin(angle)}
                    stroke="#475569"
                    strokeWidth="0.5"
                />
            );
        });
        return gridLines;
    };

    const renderLabels = () => {
        return pillars.map((pillarInfo, i) => {
            const angle = (Math.PI / 2) - (2 * Math.PI * i) / pillarCount;
            const labelRadius = radius * 1.25;
            const x = center + labelRadius * Math.cos(angle);
            const y = center - labelRadius * Math.sin(angle);
            return (
                <text
                    key={`label-${i}`}
                    x={x}
                    y={y}
                    fontSize="12"
                    fill="#94a3b8"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-semibold"
                >
                    {pillarInfo.label}
                </text>
            );
        });
    };

    return (
        <div className="flex flex-col items-center bg-slate-800 p-4 rounded-lg">
            <h3 className="font-bold text-lg text-gray-100 mb-2">RATSe Performance Profile</h3>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <g>{renderGrid()}</g>
                <g>{renderLabels()}</g>
                <polygon points={pointString} fill="rgba(16, 185, 129, 0.4)" stroke="#10b981" strokeWidth="2" />
                {points.map((p, i) => (
                    <circle key={`point-${i}`} cx={p.x} cy={p.y} r="3" fill="#10b981" />
                ))}
            </svg>
        </div>
    );
};
