import React, { useEffect, useRef } from 'react';
import { getDialoguePortrait, getHeroShowcaseCanvas } from '../game/pixelArt';
import { GraphicsMode, PortraitMood } from '../game/types';

interface PortraitCanvasProps {
  mode: GraphicsMode;
  mood: PortraitMood;
  talismanActive: boolean;
  size?: number;
  className?: string;
}

export const PortraitCanvas: React.FC<PortraitCanvasProps> = ({
  mode,
  mood,
  talismanActive,
  size = 96,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const src = getDialoguePortrait(mode, mood, talismanActive);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  }, [mode, mood, talismanActive]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      className={`pixelated block shrink-0 border border-[#334155] bg-[#070B14] ${className}`}
      aria-label={`Retrato de ${mood === 'caretaker' ? 'Preceptora' : 'Protagonista'}`}
    />
  );
};

interface HeroShowcaseCanvasProps {
  mode: GraphicsMode;
  talismanActive: boolean;
  className?: string;
}

export const HeroShowcaseCanvas: React.FC<HeroShowcaseCanvasProps> = ({
  mode,
  talismanActive,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const src = getHeroShowcaseCanvas(mode, talismanActive);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  }, [mode, talismanActive]);

  return (
    <canvas
      ref={ref}
      width={224}
      height={296}
      className={`pixelated block shrink-0 border-2 border-[#8B1E24] bg-[#070B14] ${className}`}
      aria-label="Ilustração em pixel art da protagonista no arco gótico"
    />
  );
};
