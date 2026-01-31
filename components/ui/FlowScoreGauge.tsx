'use client';

import React, { useEffect, useState } from 'react';

interface FlowScoreGaugeProps {
  score: number;
  size?: number;
  animate?: boolean;
}

export default function FlowScoreGauge({ score, size = 200, animate = true }: FlowScoreGaugeProps) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (animate) {
      let current = 0;
      const increment = score / 30;
      const timer = setInterval(() => {
        current += increment;
        if (current >= score) {
          setDisplayScore(score);
          clearInterval(timer);
        } else {
          setDisplayScore(Math.floor(current));
        }
      }, 50);
      return () => clearInterval(timer);
    } else {
      setDisplayScore(score);
    }
  }, [score, animate]);

  const getColor = (score: number) => {
    if (score >= 80) return '#00FF41'; // green
    if (score >= 60) return '#FFD60A'; // yellow
    if (score >= 40) return '#FF006E'; // pink
    return '#9D4EDD'; // purple
  };

  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;
  const color = getColor(displayScore);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(157, 78, 221, 0.2)"
          strokeWidth="12"
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1s ease-out, stroke 0.3s ease',
            filter: `drop-shadow(0 0 8px ${color})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold glow-text" style={{ color }}>
          {displayScore}
        </span>
        <span className="text-xs text-arcade-cyan mt-1">FLOW SCORE</span>
      </div>
    </div>
  );
}
