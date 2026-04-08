type MascotPose = 'idle' | 'happy' | 'excited' | 'thinking' | 'cheering' | 'wave'

type Props = {
  pose?: MascotPose
  size?: number
  speech?: string
  className?: string
}

export default function Mascot({ pose = 'idle', size = 120, speech, className = '' }: Props) {
  const isBouncing = pose === 'excited' || pose === 'cheering'

  // Eye expressions
  const eyes: Record<MascotPose, { ly: number; ry: number; lr: number; rr: number; mouth: string }> = {
    idle:     { ly: 28, ry: 28, lr: 2.5, rr: 2.5, mouth: 'M 38 34 Q 44 38 50 34' },
    happy:    { ly: 26, ry: 26, lr: 2.5, rr: 2.5, mouth: 'M 36 33 Q 44 40 52 33' },
    excited:  { ly: 24, ry: 24, lr: 3,   rr: 3,   mouth: 'M 34 32 Q 44 42 54 32' },
    thinking: { ly: 29, ry: 27, lr: 2.5, rr: 2,   mouth: 'M 39 35 Q 44 37 50 35' },
    cheering: { ly: 24, ry: 24, lr: 3,   rr: 3,   mouth: 'M 33 32 Q 44 44 55 32' },
    wave:     { ly: 27, ry: 27, lr: 2.5, rr: 2.5, mouth: 'M 37 34 Q 44 39 51 34' },
  }
  const e = eyes[pose]

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className={isBouncing ? 'animate-bounce' : ''}>
        <svg width={size} height={size * 1.3} viewBox="0 0 88 115" fill="none" xmlns="http://www.w3.org/2000/svg">

          {/* Ground shadow */}
          <ellipse cx="44" cy="112" rx="14" ry="3.5" fill="#c8b89a" opacity="0.4" />

          {/* Trunk — tall and slim like a maritime pine */}
          <rect x="40" y="55" width="8" height="55" rx="3" fill="#b5632a" />
          <rect x="41" y="57" width="3" height="51" rx="1.5" fill="#d4824a" opacity="0.35" />

          {/* Branch arms */}
          {(pose === 'wave' || pose === 'cheering' || pose === 'excited') ? (
            <>
              <line x1="41" y1="72" x2="26" y2="60" stroke="#8b4513" strokeWidth="4" strokeLinecap="round" />
              <line x1="47" y1="72" x2="62" y2="60" stroke="#8b4513" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <line x1="41" y1="74" x2="28" y2="68" stroke="#8b4513" strokeWidth="4" strokeLinecap="round" />
              <line x1="47" y1="74" x2="60" y2="68" stroke="#8b4513" strokeWidth="4" strokeLinecap="round" />
            </>
          )}

          {/* === CORONA AD OMBRELLO (Pino Marittimo) === */}
          {/* Layer 3 — base larga */}
          <ellipse cx="44" cy="50" rx="36" ry="11" fill="#1e4d10" />
          {/* Layer 2 — medio */}
          <ellipse cx="44" cy="42" rx="28" ry="10" fill="#266614" />
          {/* Layer 1 — apice */}
          <ellipse cx="44" cy="34" rx="20" ry="9" fill="#2f7a19" />
          {/* Apice arrotondato */}
          <ellipse cx="44" cy="27" rx="12" ry="8" fill="#39921e" />

          {/* Texture aghi — trattini */}
          {[...Array(10)].map((_, i) => (
            <line
              key={i}
              x1={14 + i * 7}
              y1={48 + (i % 2 === 0 ? -2 : 2)}
              x2={14 + i * 7}
              y2={54 + (i % 2 === 0 ? -2 : 2)}
              stroke="#1e4d10"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ))}

          {/* Highlight corona */}
          <ellipse cx="37" cy="30" rx="9" ry="4" fill="#4aad24" opacity="0.4" />
          <ellipse cx="53" cy="44" rx="7" ry="3" fill="#1e4d10" opacity="0.3" />

          {/* Faccia — posizionata nel layer medio della corona */}
          {/* Occhi bianchi */}
          <circle cx="39" cy={e.ly} r={e.lr + 2} fill="white" />
          <circle cx="49" cy={e.ry} r={e.rr + 2} fill="white" />
          {/* Pupille */}
          <circle cx="39" cy={e.ly} r={e.lr} fill="#1a1a1a" />
          <circle cx="49" cy={e.ry} r={e.rr} fill="#1a1a1a" />
          {/* Brillantini */}
          <circle cx="40" cy={e.ly - 0.8} r="0.8" fill="white" />
          <circle cx="50" cy={e.ry - 0.8} r="0.8" fill="white" />

          {/* Blush */}
          {(pose === 'happy' || pose === 'excited' || pose === 'cheering') && (
            <>
              <circle cx="33" cy={e.ly + 4} r="4" fill="#ff8888" opacity="0.35" />
              <circle cx="55" cy={e.ry + 4} r="4" fill="#ff8888" opacity="0.35" />
            </>
          )}

          {/* Bocca */}
          <path d={e.mouth} stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Pigne decorative */}
          <ellipse cx="22" cy="50" rx="3" ry="4" fill="#8b5e1a" />
          <ellipse cx="66" cy="49" rx="3" ry="4" fill="#8b5e1a" />

          {/* Stars for excited/cheering */}
          {(pose === 'excited' || pose === 'cheering') && (
            <>
              <text x="70" y="22" fontSize="9" fill="#fbbf24">★</text>
              <text x="8"  y="20" fontSize="8" fill="#fbbf24">★</text>
            </>
          )}

          {/* Thinking dots */}
          {pose === 'thinking' && (
            <>
              <circle cx="62" cy="18" r="1.5" fill="#266614" opacity="0.7" />
              <circle cx="67" cy="12" r="2.5" fill="#266614" opacity="0.7" />
              <circle cx="73" cy="6"  r="3.5" fill="#266614" opacity="0.7" />
            </>
          )}
        </svg>
      </div>

      {speech && (
        <div className="relative mt-1 max-w-xs">
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-l border-t border-stone-200 rotate-45" />
          <div className="bg-white border border-stone-200 rounded-2xl px-4 py-2 shadow-sm text-sm text-stone-700 text-center leading-snug">
            {speech}
          </div>
        </div>
      )}
    </div>
  )
}
