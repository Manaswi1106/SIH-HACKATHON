import React from 'react';

interface HandVisualGuideProps {
  signKey: string;
  className?: string;
  size?: number;
}

export const HandVisualGuide: React.FC<HandVisualGuideProps> = ({
  signKey,
  className = 'w-16 h-16',
  size = 64
}) => {
  const key = signKey.toLowerCase();

  // Distinct clean geometric SVG representation for ISL gestures
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 p-2 shadow-xs select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Palm Base */}
        <rect x="28" y="42" width="44" height="42" rx="14" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="3" />
        
        {/* Finger Patterns based on Sign */}
        {key.includes('help') && (
          <>
            <path d="M50 20 L50 42" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <path d="M42 28 L50 20 L58 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="22" y1="84" x2="78" y2="84" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </>
        )}

        {key.includes('medical') && (
          <>
            <rect x="44" y="16" width="12" height="42" rx="4" fill="currentColor" />
            <rect x="28" y="30" width="44" height="12" rx="4" fill="currentColor" />
          </>
        )}

        {key.includes('danger') && (
          <>
            <path d="M50 14 L80 72 L20 72 Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" fill="currentColor" fillOpacity="0.15" />
            <line x1="50" y1="36" x2="50" y2="52" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <circle cx="50" cy="62" r="3.5" fill="currentColor" />
          </>
        )}

        {key.includes('water') && (
          <>
            <path d="M35 18 L35 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M50 14 L50 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M65 18 L65 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M26 50 C26 38 74 38 74 50" stroke="currentColor" strokeWidth="3" strokeDasharray="3 3" />
          </>
        )}

        {key.includes('doctor') && (
          <>
            <circle cx="50" cy="32" r="16" stroke="currentColor" strokeWidth="4" />
            <path d="M50 24 L50 40 M42 32 L58 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <line x1="28" y1="68" x2="72" y2="68" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </>
        )}

        {key.includes('pain') && (
          <>
            <path d="M22 34 L42 46 M78 34 L58 46" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <circle cx="50" cy="46" r="4" fill="currentColor" />
            <path d="M38 68 Q50 60 62 68" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </>
        )}

        {key.includes('police') && (
          <>
            <path d="M50 16 L72 26 L72 52 Q50 74 50 74 Q28 52 28 52 L28 26 Z" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.2" />
            <polygon points="50,30 54,42 66,42 56,50 60,62 50,54 40,62 44,50 34,42 46,42" fill="currentColor" />
          </>
        )}

        {key.includes('ambulance') && (
          <>
            <path d="M20 54 L34 32 L68 32 L82 54 L82 72 L20 72 Z" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.15" />
            <circle cx="34" cy="72" r="6" fill="currentColor" />
            <circle cx="68" cy="72" r="6" fill="currentColor" />
            <line x1="50" y1="18" x2="50" y2="28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </>
        )}

        {key.includes('fire') && (
          <>
            <path d="M50 16 C38 34 30 46 30 60 C30 72 38 80 50 80 C62 80 70 72 70 60 C70 46 62 34 50 16 Z" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.2" />
            <path d="M50 44 C44 54 40 60 40 66 C40 72 44 76 50 76 C56 76 60 72 60 66 C60 60 56 54 50 44 Z" fill="currentColor" />
          </>
        )}

        {key.includes('hello') && (
          <>
            <path d="M34 16 L34 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M45 12 L45 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M56 14 L56 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M67 20 L67 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M22 36 Q18 48 30 52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </>
        )}

        {/* Default 4-finger hand shape fallback */}
        {!['help', 'medical', 'danger', 'water', 'doctor', 'pain', 'police', 'ambulance', 'fire', 'hello'].some(k => key.includes(k)) && (
          <>
            <path d="M34 18 L34 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M45 14 L45 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M56 16 L56 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M67 22 L67 44" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M24 38 Q20 50 30 54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
