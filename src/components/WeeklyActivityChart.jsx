import { useMemo } from 'react'

// Minimal, airy 7-day activity bars in the GitBook white + burnt-orange palette.
export default function WeeklyActivityChart({ activityLog = [] }) {
  const days = useMemo(() => {
    const buckets = []
    const now = new Date()
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now)
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      buckets.push({
        key,
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        fullLabel: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        isToday: i === 0,
        count: 0,
      })
    }

    const indexMap = new Map(buckets.map((b, idx) => [b.key, idx]))
    for (const item of activityLog) {
      if (!item?.timestamp) continue
      const key = new Date(item.timestamp).toISOString().slice(0, 10)
      if (indexMap.has(key)) buckets[indexMap.get(key)].count += 1
    }
    return buckets
  }, [activityLog])

  const maxCount = Math.max(1, ...days.map((d) => d.count))
  const totalWeek = days.reduce((sum, d) => sum + d.count, 0)

  return (
    <div>
      <div className="flex h-28 items-end justify-between gap-2.5 border-b border-[#E5E7EB] pb-2">
        {days.map((day) => {
          const pct = day.count > 0 ? Math.max(16, Math.round((day.count / maxCount) * 100)) : 6
          return (
            <div
              key={day.key}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              title={`${day.fullLabel}: ${day.count} ${day.count === 1 ? 'action' : 'actions'}`}
            >
              <span className="tabular-nums text-[10px] font-medium text-[#4B5563] opacity-0 transition group-hover:opacity-100">
                {day.count}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className={`w-full max-w-[28px] rounded-t transition-colors ${
                    day.count > 0
                      ? day.isToday
                        ? 'bg-[#111827]'
                        : 'bg-[#1F2937]'
                      : 'bg-[#E5E7EB]'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        {days.map((day) => (
          <span
            key={day.key}
            className={`flex-1 text-center text-[11px] ${
              day.isToday ? 'font-semibold text-[#1F2937]' : 'text-[#6B7280]'
            }`}
          >
            {day.label}
          </span>
        ))}
      </div>

      <p className="mt-4 text-[12.5px] text-[#6B7280] tabular-nums">
        {totalWeek > 0 ? (
          <>
            <strong className="font-medium text-[#1F2937]">{totalWeek}</strong>{' '}
            {totalWeek === 1 ? 'action' : 'actions'} logged over the past 7 days
          </>
        ) : (
          'No actions logged yet this week.'
        )}
      </p>
    </div>
  )
}
