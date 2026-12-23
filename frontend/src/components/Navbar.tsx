import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';

interface NavbarProps {
  page: 'story' | 'dashboard';
  onReturnToStory: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ page, onReturnToStory }) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-white/10 bg-[#07090d]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 md:px-12">
        <button
          onClick={() =>
            page === 'dashboard'
              ? onReturnToStory()
              : window.scrollTo({ top: 0, behavior: 'smooth' })
          }
          className="flex items-center gap-2.5 text-left"
        >
          <Shield className="h-4 w-4 text-[#2dd4bf]" />
          <span className="font-editorial text-sm font-semibold tracking-wider text-[#f0f2f5]">
            CITYSHIELD <span className="text-[#2dd4bf]">AI</span>
          </span>
        </button>

        <nav className="hidden items-center gap-6 font-mono-tech text-xs text-[#8a94a6] md:flex">
          <button
            onClick={() =>
              page === 'dashboard' ? onReturnToStory() : scrollToSection('story-scenes')
            }
            className="transition-colors hover:text-[#f0f2f5]"
          >
            01. STORY
          </button>
          {page === 'dashboard' && (
            <>
              <button
                onClick={() => scrollToSection('digital-twin')}
                className="transition-colors hover:text-[#f0f2f5]"
              >
                02. DIGITAL TWIN
              </button>
              <button
                onClick={() => scrollToSection('command-centre')}
                className="border border-[#2dd4bf]/40 bg-[#2dd4bf]/10 px-3 py-1 text-[#2dd4bf] transition-colors hover:bg-[#2dd4bf]/20"
              >
                03. COMMAND CENTRE
              </button>
            </>
          )}
        </nav>
      </div>

      {/* Minimal Scroll Progress Indicator */}
      <div className="h-[2px] w-full bg-white/5">
        <div
          className="h-full bg-[#2dd4bf] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  );
};
