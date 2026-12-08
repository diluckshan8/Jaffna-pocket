import React from 'react';
import { CREATURE_SPECIES } from '../game/creatures';

interface CreatureSpriteProps {
  speciesId: string;
  size?: number;
  flipX?: boolean;
  hitFlash?: boolean;
  fainted?: boolean;
  className?: string;
}

export const CreatureSprite: React.FC<CreatureSpriteProps> = ({
  speciesId,
  size = 140,
  flipX = false,
  hitFlash = false,
  fainted = false,
  className = '',
}) => {
  const species = CREATURE_SPECIES[speciesId] ?? CREATURE_SPECIES.nallurix;
  const { primary, secondary, accent, outline } = species.palette;

  const transformStyle = `${flipX ? 'scaleX(-1)' : ''} ${
    fainted ? 'translateY(18px) rotate(-14deg) scale(0.86)' : ''
  }`;

  const renderSpeciesArt = () => {
    switch (speciesId) {
      case 'nallurix':
        // Sacred Temple Peacock Flame Chick
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Saffron-teal flaming peacock tail fan */}
            <path d="M56 64 C20 34, 24 12, 48 22 C54 10, 74 10, 76 26 C96 16, 102 38, 72 64 Z" fill={secondary} />
            <circle cx="38" cy="30" r="6" fill={accent} />
            <circle cx="62" cy="22" r="7" fill={accent} />
            <circle cx="84" cy="32" r="6" fill={accent} />
            <circle cx="62" cy="22" r="3" fill={primary} stroke="none" />
            {/* Legs */}
            <path d="M54 92 L50 108 M68 92 L72 108" stroke={outline} strokeWidth="3.5" />
            {/* Plump ember body */}
            <ellipse cx="60" cy="74" rx="22" ry="20" fill={primary} />
            <ellipse cx="63" cy="77" rx="13" ry="12" fill={secondary} stroke="none" />
            {/* Wing */}
            <path d="M40 70 C34 80, 44 88, 56 80 Z" fill={accent} />
            {/* Head & Crest */}
            <circle cx="68" cy="48" r="15" fill={primary} />
            <path d="M64 34 L58 20 M68 33 L68 18 M72 34 L77 21" stroke={secondary} strokeWidth="3" />
            <circle cx="58" cy="20" r="2.8" fill={accent} />
            <circle cx="68" cy="18" r="3" fill={secondary} />
            <circle cx="77" cy="21" r="2.8" fill={accent} />
            {/* Beak & Bright Eye */}
            <polygon points="81,46 93,50 81,54" fill={secondary} />
            <circle cx="74" cy="46" r="3.6" fill="#1d110a" stroke="none" />
            <circle cx="75.2" cy="44.8" r="1.3" fill="#ffffff" stroke="none" />
          </g>
        );
      case 'palmyro':
        // Palmyra-Crested Tortoise
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Radiating Palmyra fan frond sprouting from shell */}
            <path d="M58 42 L34 18 M58 42 L46 12 M58 42 L58 10 M58 42 L70 12 M58 42 L82 18" stroke={primary} strokeWidth="6" />
            <path d="M36 22 Q58 8 80 22 Q68 34 58 42 Q48 34 36 22 Z" fill={primary} />
            {/* Feet */}
            <ellipse cx="38" cy="96" rx="9" ry="7" fill={primary} />
            <ellipse cx="80" cy="96" rx="9" ry="7" fill={primary} />
            {/* Sturdy Jaggery Shell */}
            <path d="M24 84 C24 44, 92 44, 92 84 Z" fill={secondary} />
            <path d="M30 84 L86 84" stroke={accent} strokeWidth="5" />
            <polygon points="58,52 70,64 58,76 46,64" fill={accent} />
            {/* Friendly Tortoise Head */}
            <circle cx="94" cy="72" r="14" fill={primary} />
            <circle cx="99" cy="69" r="3.4" fill="#182616" stroke="none" />
            <circle cx="100" cy="68" r="1.2" fill="#ffffff" stroke="none" />
            <path d="M94 78 Q100 81 104 77" fill="none" stroke={outline} strokeWidth="2.5" />
          </g>
        );
      case 'lagoona':
        // Turquoise Lagoon Otter-Sprite with Coral Pearl Collar
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Swishing fin tail */}
            <path d="M38 82 C12 88, 12 60, 28 54 C20 66, 28 72, 42 74 Z" fill={secondary} />
            {/* Sleek body */}
            <ellipse cx="60" cy="78" rx="22" ry="20" fill={primary} />
            <ellipse cx="63" cy="82" rx="13" ry="13" fill={secondary} stroke="none" />
            {/* Coral collar pearls */}
            <circle cx="48" cy="64" r="5" fill={accent} />
            <circle cx="60" cy="67" r="5.5" fill="#fff5e4" />
            <circle cx="72" cy="64" r="5" fill={accent} />
            {/* Paws */}
            <ellipse cx="46" cy="94" rx="7" ry="5" fill={primary} />
            <ellipse cx="74" cy="94" rx="7" ry="5" fill={primary} />
            {/* Head & Fin Ears */}
            <path d="M44 40 L34 26 L52 34 Z" fill={secondary} />
            <path d="M76 40 L86 26 L68 34 Z" fill={secondary} />
            <circle cx="60" cy="48" r="18" fill={primary} />
            <ellipse cx="62" cy="52" rx="10" ry="7" fill="#e6fcff" stroke="none" />
            {/* Eyes & Nose */}
            <circle cx="53" cy="46" r="3.5" fill="#0b242c" stroke="none" />
            <circle cx="69" cy="46" r="3.5" fill="#0b242c" stroke="none" />
            <circle cx="54.2" cy="44.8" r="1.2" fill="#ffffff" stroke="none" />
            <circle cx="70.2" cy="44.8" r="1.2" fill="#ffffff" stroke="none" />
            <polygon points="58,51 64,51 61,54" fill={accent} stroke="none" />
          </g>
        );
      case 'chiliflare':
        // Jaffna Red-Chili Ember Drake
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Curled chili tail with flame tip */}
            <path d="M36 82 C14 78, 12 46, 30 34 C28 48, 34 58, 44 68 Z" fill={secondary} />
            <path d="M24 36 C18 22, 32 16, 36 28 Z" fill="#ffe169" />
            {/* Green calyx collar */}
            <path d="M44 58 L38 46 L52 52 L60 44 L68 52 L82 46 L76 58 Z" fill={accent} />
            {/* Body */}
            <ellipse cx="60" cy="78" rx="21" ry="18" fill={primary} />
            <ellipse cx="64" cy="80" rx="11" ry="11" fill={secondary} stroke="none" />
            {/* Head */}
            <path d="M46 42 Q66 28 84 44 Q88 58 68 62 Q48 62 46 42 Z" fill={primary} />
            <circle cx="72" cy="46" r="3.8" fill="#1f0904" stroke="none" />
            <circle cx="73.5" cy="44.8" r="1.3" fill="#fff4d2" stroke="none" />
            <path d="M74 56 L84 54" stroke={outline} strokeWidth="2.5" />
            {/* Feet */}
            <path d="M48 94 L44 105 M72 94 L76 105" stroke={outline} strokeWidth="4" />
          </g>
        );
      case 'banyant':
        // Banyan Root Spirit with Crimson Hibiscus Crown
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Root legs */}
            <path d="M44 88 C36 100, 32 106, 26 106 M56 90 L54 106 M68 90 L70 106 M78 88 C86 100, 90 106, 96 106" fill="none" stroke={secondary} strokeWidth="6" />
            {/* Trunk body */}
            <rect x="40" y="54" width="40" height="40" rx="14" fill={secondary} />
            {/* Lush leafy canopy */}
            <circle cx="42" cy="48" r="18" fill={primary} />
            <circle cx="78" cy="48" r="18" fill={primary} />
            <circle cx="60" cy="36" r="22" fill={primary} />
            {/* Crimson Jaffna Hibiscus bloom */}
            <circle cx="60" cy="24" r="9" fill={accent} />
            <circle cx="51" cy="28" r="6" fill={accent} />
            <circle cx="69" cy="28" r="6" fill={accent} />
            <circle cx="60" cy="26" r="3.5" fill="#ffd966" stroke="none" />
            {/* Gentle glowing eyes */}
            <circle cx="51" cy="70" r="4" fill="#ffe985" />
            <circle cx="69" cy="70" r="4" fill="#ffe985" />
            <path d="M55 80 Q60 84 65 80" fill="none" stroke="#1c1108" strokeWidth="2.5" />
          </g>
        );
      case 'thulafrog':
        // Well-Sweep Monsoon Bullfrog with Lotus Umbrella
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Lotus leaf umbrella */}
            <path d="M24 34 Q60 12 96 34 Q60 44 24 34 Z" fill={secondary} />
            <path d="M60 36 L60 56" stroke="#2c6e49" strokeWidth="4" />
            {/* Plump frog body */}
            <ellipse cx="60" cy="78" rx="28" ry="22" fill={primary} />
            <ellipse cx="60" cy="84" rx="18" ry="12" fill="#e6f7f2" stroke="none" />
            {/* Big expressive top eyes */}
            <circle cx="45" cy="56" r="10" fill={primary} />
            <circle cx="75" cy="56" r="10" fill={primary} />
            <circle cx="45" cy="56" r="5.5" fill={accent} stroke="none" />
            <circle cx="75" cy="56" r="5.5" fill={accent} stroke="none" />
            <circle cx="45" cy="56" r="2.6" fill="#12212c" stroke="none" />
            <circle cx="75" cy="56" r="2.6" fill="#12212c" stroke="none" />
            {/* Wide cheerful smile */}
            <path d="M44 74 Q60 82 76 74" fill="none" stroke={outline} strokeWidth="2.8" />
            {/* Webbed feet */}
            <ellipse cx="36" cy="98" rx="11" ry="6" fill={secondary} />
            <ellipse cx="84" cy="98" rx="11" ry="6" fill={secondary} />
          </g>
        );
      case 'sanguvolt':
        // Causeway Lightning Sea-Hawk
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Jagged lightning wings */}
            <polygon points="56,64 12,34 28,58 14,70 46,78" fill={primary} />
            <polygon points="64,64 108,34 92,58 106,70 74,78" fill={primary} />
            <polygon points="54,64 24,44 36,60 48,70" fill={secondary} stroke="none" />
            <polygon points="66,64 96,44 84,60 72,70" fill={secondary} stroke="none" />
            {/* Sleek azure chest */}
            <ellipse cx="60" cy="72" rx="16" ry="20" fill={accent} />
            <polygon points="52,68 60,86 68,68" fill={secondary} stroke="none" />
            {/* Fierce hawk head & crest */}
            <circle cx="60" cy="44" r="14" fill={primary} />
            <polygon points="52,32 60,14 68,32" fill={secondary} />
            <polygon points="55,48 65,48 60,57" fill="#fff5cc" />
            <circle cx="53" cy="43" r="3" fill="#1a1204" stroke="none" />
            <circle cx="67" cy="43" r="3" fill="#1a1204" stroke="none" />
            {/* Talons */}
            <path d="M52 92 L48 104 M68 92 L72 104" stroke={primary} strokeWidth="4" />
          </g>
        );
      case 'palkray':
        // Bioluminescent Casuarina Manta Glider
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Whipping voltage tail */}
            <path d="M60 88 Q68 104 52 110 Q42 114 48 104" fill="none" stroke={secondary} strokeWidth="4.5" />
            {/* Diamond manta wings */}
            <path d="M60 26 C88 42, 110 56, 106 72 C88 76, 74 86, 60 92 C46 86, 32 76, 14 72 C10 56, 32 42, 60 26 Z" fill={primary} />
            {/* Bioluminescent golden stripes */}
            <path d="M32 62 Q46 56 54 68" fill="none" stroke={secondary} strokeWidth="4.5" />
            <path d="M88 62 Q74 56 66 68" fill="none" stroke={secondary} strokeWidth="4.5" />
            <circle cx="60" cy="52" r="7" fill={accent} stroke="none" />
            {/* Eyes */}
            <circle cx="48" cy="44" r="3.5" fill="#fff8cc" stroke="none" />
            <circle cx="72" cy="44" r="3.5" fill="#fff8cc" stroke="none" />
            <circle cx="48" cy="44" r="1.6" fill="#0d232b" stroke="none" />
            <circle cx="72" cy="44" r="1.6" fill="#0d232b" stroke="none" />
          </g>
        );
      case 'koralith':
        // Dutch Fort Coral-Limestone Bastion Golem
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Heavy bastion fists */}
            <rect x="16" y="58" width="20" height="28" rx="6" fill={primary} />
            <rect x="84" y="58" width="20" height="28" rx="6" fill={primary} />
            {/* Fortress torso */}
            <polygon points="34,42 86,42 92,90 28,90" fill={secondary} />
            {/* Stone crenellation crown */}
            <path d="M36 42 L36 28 L48 28 L48 36 L54 36 L54 26 L66 26 L66 36 L72 36 L72 28 L84 28 L84 42 Z" fill={primary} />
            {/* Moss patches */}
            <path d="M34 44 Q46 52 54 44 Z" fill={accent} stroke="none" />
            <path d="M72 78 Q82 70 88 82 Z" fill={accent} stroke="none" />
            {/* Glowing visor slit */}
            <rect x="44" y="54" width="32" height="10" rx="4" fill="#2c1f14" />
            <circle cx="52" cy="59" r="3" fill="#ffd966" stroke="none" />
            <circle cx="68" cy="59" r="3" fill="#ffd966" stroke="none" />
            {/* Pillar legs */}
            <rect x="38" y="88" width="16" height="16" rx="4" fill={primary} />
            <rect x="66" y="88" width="16" height="16" rx="4" fill={primary} />
          </g>
        );
      case 'gopurax':
      default:
        // Legendary Gilded Lion-Peacock Temple Guardian
        return (
          <g stroke={outline} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {/* Radiant golden gopuram halo */}
            <path d="M60 10 L70 28 L90 22 L82 40 L102 48 L84 62 L92 80 L60 72 L28 80 L36 62 L18 48 L38 40 L30 22 L50 28 Z" fill={secondary} />
            {/* Crimson ceremonial mantle */}
            <path d="M34 64 Q60 52 86 64 L80 96 L40 96 Z" fill={accent} />
            {/* Golden armored torso */}
            <ellipse cx="60" cy="76" rx="20" ry="18" fill={primary} />
            {/* Regal lion-guardian head */}
            <circle cx="60" cy="48" r="18" fill={primary} />
            <polygon points="48,30 60,16 72,30" fill={accent} />
            <circle cx="60" cy="38" r="3.5" fill="#fff4bd" stroke="none" />
            {/* Glowing fierce eyes */}
            <polygon points="47,47 56,49 49,53" fill="#fff8d6" stroke="none" />
            <polygon points="73,47 64,49 71,53" fill="#fff8d6" stroke="none" />
            {/* Claws */}
            <ellipse cx="44" cy="98" rx="9" ry="6" fill={secondary} />
            <ellipse cx="76" cy="98" rx="9" ry="6" fill={secondary} />
          </g>
        );
    }
  };

  return (
    <div
      className={`inline-flex items-center justify-center transition-transform duration-200 ${className}`}
      style={{
        width: size,
        height: size,
        transform: transformStyle,
        filter: hitFlash ? 'brightness(2.8) contrast(0.6)' : fainted ? 'grayscale(0.75) opacity(0.5)' : 'none',
      }}
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        role="img"
        aria-label={`${species.name} (${species.type} creature)`}
      >
        <ellipse cx="60" cy="107" rx="34" ry="8" fill="rgba(22, 14, 8, 0.28)" />
        {renderSpeciesArt()}
      </svg>
    </div>
  );
};
