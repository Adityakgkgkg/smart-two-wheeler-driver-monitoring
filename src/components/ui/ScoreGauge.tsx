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
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, score));
  const progress = (clampedScore / 100) * circumference * 0.75; // 270° arc
  const rotation = 135;

  const getColor = () => {
    if (clampedScore >= 80) return { stroke: "#22C55E", bg: "rgba(34,197,94,0.06)" };
    if (clampedScore >= 50) return { stroke: "#F59E0B", bg: "rgba(245,158,11,0.06)" };
    return { stroke: "#EF4444", bg: "rgba(239,68,68,0.06)" };
  };

  const { stroke, bg } = getColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Subtle background circle */}
        <div
          className="absolute inset-3 rounded-full"
          style={{ background: bg }}
        />

        <svg width={size} height={size}>
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="8"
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
            strokeWidth="8"
            strokeDasharray={`${progress} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
            style={{
              filter: `drop-shadow(0 0 4px ${stroke}33)`,
              transition: "stroke-dasharray 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold tracking-tight"
            style={{ color: stroke, fontSize: size * 0.22 }}
          >
            {clampedScore}
          </span>
          <span className="text-[11px] text-[#6B7280] mt-0.5 font-medium">{label}</span>
        </div>
      </div>
    </div>
  );
}
