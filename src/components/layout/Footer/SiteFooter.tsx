import React from 'react';
import { ExternalLink } from '../../common/ExternalLink';

export const SiteFooter: React.FC = () => {
  return (
    <footer className="site-footer w-full max-w-5xl mx-auto px-4 py-8 mt-16 border-t border-slate-800/80 text-sm text-slate-400">
      <div className="footer-container flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-slate-800/50 shadow-lg">
        {/* Left Side: Copyright & Affiliation */}
        <div className="footer-left flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-right">
          <span className="copyright font-medium text-slate-300">
            © 2026 Dr. Ehsan Abedini. All rights reserved.
          </span>
          <span className="hidden md:inline text-slate-600">·</span>
          <span className="affiliation text-xs text-slate-400">
            Mazandaran University of Medical Sciences
          </span>
        </div>

        {/* Right Side: Metadata & Status */}
        <div className="footer-right flex items-center gap-3 text-xs text-slate-500">
          <span>Academic Homepage</span>
          <span>·</span>
          <span>Last reviewed: October 2026</span>
          <span>·</span>
          <ExternalLink
            href="https://github.com/ehsan-abedini"
            className="text-blue-400 hover:text-blue-350 transition-colors"
          >
            GitHub ↗
          </ExternalLink>
        </div>

      </div>
    </footer>
  );
};
