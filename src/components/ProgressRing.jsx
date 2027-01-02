// Crisp inline SVG circular progress ring with zero chart library bloat.
export default function ProgressRing({
  percent = 0,
  size = 64,
  strokeWidth = 5,
  trackColor = 'rgba(22, 48, 43, 0.1)',
  progressColor = '#111827',
  labelClassName = 'text-[13px] font-semibold text-[#17211D]',
  showLabel = true,
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms ease' }}
        />
      </svg>
      {showLabel && (
        <span className={`font-mono tabular-nums absolute ${labelClassName}`}>
          {clamped}%
        </span>
      )}
    </div>
  )
}
