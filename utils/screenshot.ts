
import React from 'react';

declare global {
    interface Window {
        html2canvas: any;
    }
}

export const handleScreenshot = (elementRef: React.RefObject<HTMLElement>, filename = 'ratse-summary.png') => {
    if (elementRef.current && window.html2canvas) {
        window.html2canvas(elementRef.current, {
            backgroundColor: '#0f172a', // Corresponds to slate-900
            useCORS: true,
        }).then((canvas: HTMLCanvasElement) => {
            const image = canvas.toDataURL('image/png', 1.0);
            const a = document.createElement('a');
            a.href = image;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }).catch((err: Error) => {
            console.error("Failed to capture screenshot:", err);
        });
    } else {
        console.error('Screenshot element not found or html2canvas library is not loaded.');
    }
};
