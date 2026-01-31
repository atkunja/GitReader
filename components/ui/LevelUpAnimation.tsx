'use client';

import React, { useEffect, useState } from 'react';

interface LevelUpAnimationProps {
  trigger: boolean;
  onComplete?: () => void;
}

export default function LevelUpAnimation({ trigger, onComplete }: LevelUpAnimationProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (trigger) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [trigger, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="level-up-animation">
        <div className="text-center">
          <div className="text-8xl font-bold glow-text text-arcade-green mb-4">
            LEVEL UP!
          </div>
          <div className="text-2xl text-arcade-yellow glow-text">
            🎮 Flow Score Increased! 🎮
          </div>
        </div>
      </div>
    </div>
  );
}
