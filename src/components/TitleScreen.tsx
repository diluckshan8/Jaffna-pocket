import React, { useState } from 'react';
import { CREATURE_SPECIES, STARTER_IDS, TYPE_COLORS } from '../game/creatures';
import { CreatureSprite } from './CreatureSprite';

const TITLE_BG_SRC = '/src/assets/images/title_bg_1796754358509.jpg';

interface TitleScreenProps {
  selectedStarter: string;
  onSelectStarter: (speciesId: string) => void;
  hasSave: boolean;
  onStartNew: () => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedStarter,
  onSelectStarter,
  hasSave,
  onStartNew,
  onContinue,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#1e1510]">
      {/* Full-bleed illustrated Jaffna Peninsula key art */}
      {!imgFailed ? (
        <img
          src={TITLE_BG_SRC}
          alt="Sunlit Jaffna Peninsula with Nallur Kandaswamy Temple gopuram, swaying Palmyra palms, red-earth path, and turquoise lagoon"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-right md:object-center"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, #2a3e54 0%, #c97d42 52%, #e8b55d 100%)',
          }}
        />
      )}

      {/* Measured left-side atmospheric scrim preserving the right-side Nallur Gopuram & Palmyra palms */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(24, 16, 11, 0.78) 0%, rgba(28, 19, 13, 0.5) 42%, rgba(28, 19, 13, 0.1) 70%, rgba(28, 19, 13, 0.02) 100%)',
        }}
      />

      {/* Foreground Title & Starter Composition anchored in the calm left sky negative space */}
      <div className="relative z-10 h-full flex flex-col justify-between px-6 py-7 sm:px-12 sm:py-10 max-w-2xl">
        <div className="flex flex-col gap-5 sm:gap-6 my-auto">
          {/* Bespoke inline SVG Title Lockup */}
          <div className="w-full max-w-[460px]">
            <svg
              viewBox="0 0 460 132"
              className="w-full h-auto drop-shadow-[0_6px_18px_rgba(18,10,5,0.65)]"
              role="img"
              aria-label="Jaffna Pocket: Palmyra Chronicles"
            >
              {/* Palmyra Crest Emblem */}
              <g transform="translate(8, 16)">
                <circle
                  cx="36"
                  cy="36"
                  r="32"
                  fill="#261810"
                  stroke="#e8b84a"
                  strokeWidth="3"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="26"
                  fill="none"
                  stroke="#c95124"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                {/* Stylized Gopuram + Palmyra Silhouette */}
                <path
                  d="M23 52 L27 38 L31 28 L36 18 L41 28 L45 38 L49 52 Z"
                  fill="#f2b830"
                  stroke="#3b1d08"
                  strokeWidth="1.5"
                />
                <path
                  d="M17 48 C14 38, 18 28, 25 26 M55 48 C58 38, 54 28, 47 26"
                  fill="none"
                  stroke="#6ec06b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="21"
                  y1="52"
                  x2="51"
                  y2="52"
                  stroke="#faf0d7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Title Wordmark */}
              <text
                x="92"
                y="62"
                fill="#fff6e2"
                stroke="#2b170b"
                strokeWidth="7"
                paintOrder="stroke fill"
                style={{
                  fontFamily: 'Fraunces, Georgia, serif',
                  fontWeight: 700,
                  fontSize: '46px',
                  letterSpacing: '0.01em',
                }}
              >
                Jaffna Pocket
              </text>

              {/* Ornate brass divider & subtitle */}
              <line
                x1="94"
                y1="78"
                x2="432"
                y2="78"
                stroke="#e8b84a"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
              <text
                x="94"
                y="104"
                fill="#f7d88b"
                stroke="#26140a"
                strokeWidth="4"
                paintOrder="stroke fill"
                style={{
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  fontWeight: 600,
                  fontSize: '16px',
                  letterSpacing: '0.18em',
                }}
              >
                PALMYRA CHRONICLES · SRI LANKA
              </text>
            </svg>
          </div>

          {/* Starter Partner Selection */}
          <div className="flex flex-col gap-2.5 max-w-[490px]">
            <p className="text-sm font-medium text-[#f5e7cb]">
              Choose your Yalpanam partner to begin at Nallur Courtyard:
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Choose starter creature">
              {STARTER_IDS.map((id) => {
                const sp = CREATURE_SPECIES[id];
                const isSelected = selectedStarter === id;
                const colors = TYPE_COLORS[sp.type];
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectStarter(id)}
                    className={`group flex flex-col items-center p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5c242] ${
                      isSelected
                        ? 'bg-[#2b1d14]/95 border-[#f2be42] shadow-[0_6px_20px_rgba(0,0,0,0.45)] -translate-y-0.5'
                        : 'bg-[#1c130d]/82 border-[#574130] hover:border-[#b58a4d]'
                    }`}
                  >
                    <CreatureSprite
                      speciesId={id}
                      size={84}
                      className={isSelected ? 'animate-creature-bob' : ''}
                    />
                    <span className="mt-0.5 text-sm font-bold text-[#fff5e0] whitespace-nowrap">
                      {sp.name}
                    </span>
                    <span
                      className="text-xs font-semibold tracking-wide"
                      style={{ color: colors.border }}
                    >
                      {sp.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Actions (<= 2 actions) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasSave ? (
              <>
                <button
                  type="button"
                  data-start="true"
                  onClick={onContinue}
                  className="px-7 py-3.5 rounded-xl bg-[#d95326] hover:bg-[#eb6132] active:translate-y-0.5 text-[#fff8eb] font-bold text-base tracking-wide border-2 border-[#f7c85c] shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7c85c]"
                >
                  Continue Journey
                </button>
                <button
                  type="button"
                  onClick={onStartNew}
                  className="px-5 py-3.5 rounded-xl bg-[#291c14]/90 hover:bg-[#3a281d] text-[#f5e7cb] font-semibold text-sm border border-[#785a3a] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7c85c]"
                >
                  New Adventure
                </button>
              </>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onStartNew}
                className="px-8 py-3.5 rounded-xl bg-[#d95326] hover:bg-[#eb6132] active:translate-y-0.5 text-[#fff8eb] font-bold text-base tracking-wide border-2 border-[#f7c85c] shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7c85c]"
              >
                Start Adventure
              </button>
            )}
          </div>
        </div>

        {/* Single flat borderless control-hint line in bottom safe margin */}
        <p className="text-xs sm:text-sm text-[#e8d9be]/90 tracking-wide">
          WASD / Arrows Move · E / Space Interact · I Party &amp; Dex · M Mute · Esc Pause
        </p>
      </div>
    </main>
  );
};
