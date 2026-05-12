"use client";

interface ScoreGaugeProps {
  score: number;
  size?: number;
  label?: string;
}

export default function ScoreGauge({
  score,
  size = 180,
  label = "DriveScore",
}: ScoreGaugeProps) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const progress = (clampedScore / 100) * circumference * 0.75; // 270° arc
  const rotation = 135; // Start at bottom-left

  const getColor = () => {
    if (clampedScore >= 80) return { stroke: "#22c55e", glow: "rgba(34,197,94,0.3)" };
    if (clampedScore >= 50) return { stroke: "#f59e0b", glow: "rgba(245,158,11,0.3)" };
    return { stroke: "#ef4444", glow: "rgba(239,68,68,0.3)" };
  };

  const { stroke, glow } = getColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-0">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="10"
            strokeDasharray={`${progress} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
            style={{
              filter: `drop-shadow(0 0 8px ${glow})`,
              transition: "stroke-dasharray 1s ease-out",
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold"
            style={{ color: stroke }}
          >
            {clampedScore}
          </span>
          <span className="text-xs text-slate-500 mt-1">{label}</span>
        </div>
      </div>
    </div>
  );
}
