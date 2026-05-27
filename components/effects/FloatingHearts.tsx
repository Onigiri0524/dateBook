"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

interface FloatingHeartsProps {
  count?: number;
  intensity?: number;
}

function pseudoRandom(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function FloatingHearts({ count = 12, intensity = 1 }: FloatingHeartsProps) {
  const hearts = useMemo(
    () =>
      Array.from({ length: Math.floor(count * intensity) }, (_, i) => {
        const base = i + count * 31 + Math.floor(intensity * 100);
        const left = pseudoRandom(base + 1);
        const delay = pseudoRandom(base + 2);
        const duration = pseudoRandom(base + 3);
        const size = pseudoRandom(base + 4);
        const emojiPick = pseudoRandom(base + 5);

        return {
          id: i,
          left: `${left * 100}%`,
          delay: delay * 5,
          duration: 6 + duration * 8,
          size: 14 + size * 22,
          emoji: ["💖", "💕", "💗", "💓", "❤️", "✨"][Math.floor(emojiPick * 6)],
        };
      }),
    [count, intensity]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {hearts.map((h) => (
        <motion.span
          key={h.id}
          className="absolute opacity-60"
          style={{ left: h.left, fontSize: h.size, bottom: "-5%" }}
          animate={{
            y: [0, -1100],
            x: [0, Math.sin(h.id) * 40],
            rotate: [0, 360],
            opacity: [0, 0.8, 0],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {h.emoji}
        </motion.span>
      ))}
    </div>
  );
}
