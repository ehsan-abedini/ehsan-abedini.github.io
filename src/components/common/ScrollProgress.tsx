import React, { useEffect, useState } from 'react';

export const ScrollProgress: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      // پشتیبانی جامع از تمام موتورهای مرورگر (Webkit, Gecko, Blink)
      const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

      const scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );

      const clientHeight = window.innerHeight || document.documentElement.clientHeight;

      const totalScrollable = scrollHeight - clientHeight;

      if (totalScrollable > 0) {
        const currentProgress = (scrollTop / totalScrollable) * 100;
        setProgress(Math.min(100, Math.max(0, currentProgress)));
      } else {
        setProgress(0);
      }
    };

    // یک‌بار در همان لحظه مانت اجرا شود
    updateProgress();

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[4px] bg-transparent pointer-events-none"
      style={{ zIndex: 99999, transform: 'translateZ(0)' }}
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-600 transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};
