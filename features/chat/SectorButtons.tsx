
import React from 'react';

export const SectorButtons: React.FC<{ onSelect: (sector: string) => void }> = ({ onSelect }) => (
    <div className="flex justify-center gap-3 flex-wrap mt-4">
        {[
            'Healthcare', 'Finance', 'Education', 'Government', 
            'E-commerce & Retail', 'Logistics & Supply Chain', 'Media & Entertainment',
            'Automotive & Transportation', 'HR & Recruitment', 'Energy & Utilities',
            'Legal & Professional Services', 'Scientific Research', 'Other'
        ].map(sector => (
            <button key={sector} onClick={() => onSelect(sector)} className={`px-4 py-2 rounded-xl font-semibold ${sector === 'Other' ? 'bg-slate-500 hover:bg-slate-600' : 'bg-sky-600 hover:bg-sky-700'} text-white`}>{sector}</button>
        ))}
    </div>
);
