import { useState } from 'react';
import { motion } from 'framer-motion';
import { playSqueakSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { cn } from '@/lib/utils';

export type MascotName = 'sari' | 'juan';
export type MascotMood = 'happy' | 'cheer' | 'think' | 'sad';

const PROFILE = {
  sari: {
    label: 'Sari',
    skin: '#E8B58A',
    hair: '#2A1A14',
    shirt: '#CE1126',
    phrases: ['Halo! Aku Sari!', 'Kumusta! Ako si Sari!', 'Tara, mag-aral tayo!'],
  },
  juan: {
    label: 'Juan',
    skin: '#CF9468',
    hair: '#1C130F',
    shirt: '#0038A8',
    phrases: ['Mabuhay! Ako si Juan!', 'Ang galing mo!', 'Kaya mo yan!'],
  },
} as const;

const SPEAK: Record<MascotName, string[]> = {
  sari: ['Kumusta! Ako si Sari!', 'Tara, mag-aral tayo!', 'Salamat po!'],
  juan: ['Mabuhay! Ako si Juan!', 'Ang galing mo!', 'Kaya mo yan!'],
};

interface MascotProps {
  who: MascotName;
  mood?: MascotMood;
  size?: number;
  /** Bila true, maskot bisa dicolek: cicit + sapaan Tagalog */
  interactive?: boolean;
  className?: string;
}

const DARK = '#1B1B2F';

function Eyes({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <g fill="none" stroke={DARK} strokeWidth="3.2" strokeLinecap="round">
        <path d="M39 64 Q46 55 53 64" />
        <path d="M67 64 Q74 55 81 64" />
      </g>
    );
  }
  const lookUp = mood === 'think';
  const dx = lookUp ? 1.6 : 0;
  const dy = lookUp ? -1.8 : 0;
  return (
    <g>
      <ellipse cx="46" cy="62" rx="4.6" ry="5.8" fill={DARK} />
      <ellipse cx="74" cy="62" rx="4.6" ry="5.8" fill={DARK} />
      <circle cx={47.6 + dx} cy={60 + dy} r="1.7" fill="#fff" />
      <circle cx={75.6 + dx} cy={60 + dy} r="1.7" fill="#fff" />
      {mood === 'sad' && (
        <g stroke={DARK} strokeWidth="2.6" strokeLinecap="round">
          <path d="M39 52 L52 48" />
          <path d="M68 48 L81 52" />
        </g>
      )}
      {mood === 'think' && (
        <path d="M67 49 Q75 43 83 48" fill="none" stroke={DARK} strokeWidth="2.6" strokeLinecap="round" />
      )}
      {mood === 'sad' && <ellipse cx="80" cy="76" rx="2.6" ry="4" fill="#7DD3FC" />}
    </g>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <g>
        <path d="M47 74 Q60 98 73 74 Z" fill="#7A1C2B" />
        <ellipse cx="60" cy="85" rx="6" ry="3.4" fill="#FF7B93" />
      </g>
    );
  }
  if (mood === 'sad') {
    return <path d="M51 86 Q60 76 69 86" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" />;
  }
  if (mood === 'think') {
    return <circle cx="64" cy="81" r="3.4" fill="#7A1C2B" />;
  }
  return <path d="M50 77 Q60 89 70 77" fill="none" stroke={DARK} strokeWidth="3.2" strokeLinecap="round" />;
}

function Arms({ mood, skin, shirt }: { mood: MascotMood; skin: string; shirt: string }) {
  const stroke = { stroke: shirt, strokeWidth: 13, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'cheer') {
    return (
      <g>
        <path d="M32 114 C16 102 12 84 16 68" {...stroke} />
        <path d="M88 114 C104 102 108 84 104 68" {...stroke} />
        <circle cx="16" cy="64" r="7" fill={skin} />
        <circle cx="104" cy="64" r="7" fill={skin} />
      </g>
    );
  }
  if (mood === 'think') {
    return (
      <g>
        <path d="M30 114 C20 126 18 138 22 148" {...stroke} />
        <path d="M90 114 C106 106 100 92 84 86" {...stroke} />
        <circle cx="22" cy="148" r="7" fill={skin} />
        <circle cx="82" cy="84" r="7" fill={skin} />
      </g>
    );
  }
  return (
    <g>
      <path d="M30 114 C20 126 18 138 22 148" {...stroke} />
      <path d="M90 114 C100 126 102 138 98 148" {...stroke} />
      <circle cx="22" cy="148" r="7" fill={skin} />
      <circle cx="98" cy="148" r="7" fill={skin} />
    </g>
  );
}

export function Mascot({ who, mood = 'happy', size = 96, interactive = false, className }: MascotProps) {
  const p = PROFILE[who];
  const [taps, setTaps] = useState(0);

  const svg = (
    <svg
      viewBox="0 0 120 156"
      width={size}
      height={(size * 156) / 120}
      role={interactive ? undefined : 'img'}
      aria-label={interactive ? undefined : `Maskot ${p.label}`}
      aria-hidden={interactive ? true : undefined}
      className="block overflow-visible"
    >
      {/* rambut belakang / kucir */}
      {who === 'sari' && (
        <g fill={p.hair}>
          <ellipse cx="19" cy="76" rx="11" ry="17" />
          <ellipse cx="101" cy="76" rx="11" ry="17" />
        </g>
      )}

      {/* badan */}
      <path d="M24 156 C24 114 42 102 60 102 C78 102 96 114 96 156 Z" fill={p.shirt} />
      {who === 'sari' && <path d="M46 102 L60 118 L74 102 Z" fill="#fff" />}
      {who === 'juan' && (
        <g transform="translate(60 130)">
          <circle r="9" fill="#FCD116" />
          <g stroke="#FCD116" strokeWidth="2.2" strokeLinecap="round">
            <path d="M0-13V-16M0 13V16M-13 0H-16M13 0H16M-9-9L-11-11M9-9L11-11M-9 9L-11 11M9 9L11 11" />
          </g>
        </g>
      )}
      <Arms mood={mood} skin={p.skin} shirt={p.shirt} />

      {/* leher & telinga & kepala */}
      <rect x="52" y="90" width="16" height="16" rx="6" fill={p.skin} />
      <circle cx="24" cy="64" r="6.5" fill={p.skin} />
      <circle cx="96" cy="64" r="6.5" fill={p.skin} />
      <circle cx="60" cy="60" r="37" fill={p.skin} />

      {/* rambut depan */}
      <path d="M23 58 C23 28 42 21 60 21 C78 21 97 28 97 58 C87 45 75 40 60 40 C45 40 33 45 23 58 Z" fill={p.hair} />
      {who === 'juan' && <path d="M51 24 C49 10 63 8 68 17 C63 15 59 18 59 25 Z" fill={p.hair} />}
      {who === 'sari' && (
        <g fill="#FCD116">
          <circle cx="26" cy="52" r="6" />
          <circle cx="94" cy="52" r="6" />
        </g>
      )}

      <Eyes mood={mood} />
      <circle cx="37" cy="75" r="6" fill="#FF8FA3" fillOpacity="0.55" />
      <circle cx="83" cy="75" r="6" fill="#FF8FA3" fillOpacity="0.55" />
      <Mouth mood={mood} />
    </svg>
  );

  // `key` pada mood membuat maskot "pop" sekali setiap suasana hatinya berubah
  const pop = (
    <motion.div
      key={`${mood}-${taps}`}
      initial={{ scale: 0.86, rotate: taps > 0 ? -6 : 0 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 14 }}
    >
      {svg}
    </motion.div>
  );

  if (!interactive) {
    return <div className={cn('shrink-0', className)}>{pop}</div>;
  }

  return (
    <button
      type="button"
      aria-label={`Colek ${p.label}`}
      data-sfx="off"
      onClick={() => {
        playSqueakSfx();
        const lines = SPEAK[who];
        speakTagalog(lines[taps % lines.length] ?? lines[0] ?? 'Mabuhay!', 'normal');
        setTaps((t) => t + 1);
      }}
      className={cn('shrink-0 cursor-pointer rounded-3xl active:scale-95 transition-transform', className)}
    >
      {pop}
    </button>
  );
}
