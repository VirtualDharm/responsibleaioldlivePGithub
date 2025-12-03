
import React from 'react';
import { ActiveComponent } from '../../types';

interface NavItemProps {
    componentName: ActiveComponent;
    icon: React.ReactElement;
    label: string;
    activeComponent: ActiveComponent;
    setActiveComponent: (component: ActiveComponent) => void;
}

export const NavItem: React.FC<NavItemProps> = ({ componentName, icon, label, activeComponent, setActiveComponent }) => (
    <button
        onClick={() => setActiveComponent(componentName)}
        className={`flex flex-col items-center justify-center p-3 rounded-lg w-full transition-colors duration-200 ${activeComponent === componentName ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:bg-slate-700'}`}
        title={label}
    >
        {icon}
        <span className="text-xs mt-1">{label}</span>
    </button>
);
