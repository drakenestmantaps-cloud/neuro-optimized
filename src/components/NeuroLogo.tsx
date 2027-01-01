import React from 'react';

interface NeuroLogoProps {
  size?: 'sm' | 'md' | 'xl';
  className?: string;
}

const LETTERS = [
  { char: 'N', rotate: '-3deg', y: '0px' },
  { char: 'e', rotate: '2.5deg', y: '1.5px' },
  { char: 'u', rotate: '-1.5deg', y: '0.5px' },
  { char: 'r', rotate: '2deg', y: '1px' },
  { char: 'o', rotate: '-2.5deg', y: '1.5px' },
];

export const NeuroLogo: React.FC<NeuroLogoProps> = ({ size = 'sm', className = '' }) => {
  const sizeClass =
    size === 'xl'
      ? 'text-[86px] sm:text-[92px] leading-none'
      : size === 'md'
        ? 'text-[34px] leading-none'
        : 'text-[27px] leading-none';

  return (
    <span
      className={`font-logo inline-flex items-baseline select-none text-[#1E2A78] ${sizeClass} ${className}`}
      style={{
        filter:
          size === 'xl'
            ? 'drop-shadow(0 5px 0 rgba(19, 27, 79, 0.16))'
            : 'drop-shadow(0 2px 0 rgba(19, 27, 79, 0.12))',
      }}
      aria-label="Neuro"
    >
      {LETTERS.map((l, idx) => (
        <span
          key={idx}
          className="inline-block"
          style={{
            transform: `translateY(${l.y}) rotate(${l.rotate})`,
            marginRight: idx === 0 ? '-0.02em' : '-0.015em',
          }}
        >
          {l.char}
        </span>
      ))}
    </span>
  );
};
