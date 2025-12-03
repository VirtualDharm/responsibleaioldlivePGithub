// components/shared/AppFooter.tsx
import React from 'react';

const AppFooter: React.FC = () => {
  return (
    // Full-width footer bar
    <footer className="w-full bg-slate-800 border-t border-slate-700 text-xs text-slate-300">
      {/* Inner container aligned with the card width */}
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-end gap-3">
        
        {/* ISO Icons */}
        <div className="flex items-center gap-3">
          <img
            src="/assets/icons/iso-9001-2015-certification.jpg"
            alt="ISO 9001:2015"
            title="ISO 9001:2015 Certified"
            className="h-14"
          />
          <img
            src="/assets/icons/iso-27001-2013-certification.jpg"
            alt="ISO 27001:2013"
            title="ISO 27001:2013 Certified"
            className="h-14"
          />
        </div>

        {/* Footer Text */}
        <div className="text-center md:text-right leading-tight">
          <div>
            Powered by{" "}
            <a
              href="https://www.sasone.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 font-semibold"
            >
              SAS One
            </a>
            Version 1.2.0
          </div>
        </div>

      </div>
    </footer>
  );
};

export default AppFooter;
