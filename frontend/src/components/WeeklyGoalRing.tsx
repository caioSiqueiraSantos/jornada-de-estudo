interface WeeklyGoalRingProps {
  minutes: number
  goalHours: number
  size?: number
  strokeWidth?: number
}

export function WeeklyGoalRing({
  minutes,
  goalHours,
  size = 76,
  strokeWidth = 7,
}: WeeklyGoalRingProps) {
  const safeGoalMinutes = Math.max(goalHours * 60, 60)
  const rawPct = Math.round((minutes / safeGoalMinutes) * 100)
  const clampedPct = Math.min(100, Math.max(0, rawPct))

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clampedPct / 100) * circumference

  return (
    <div
      className="goal-ring"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={rawPct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Progresso da meta semanal: ${rawPct}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.24)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#FDE68A"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="goal-ring-center">
        <span className="goal-ring-pct tabular">{clampedPct}%</span>
      </div>
    </div>
  )
}
