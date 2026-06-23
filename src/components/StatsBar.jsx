import { Icon } from './Icon'

export default function StatsBar({ sessionsToday, totalPomos, focusMinutes, dailyGoal, streak }) {
  const goalPct = Math.min(100, Math.round((sessionsToday / dailyGoal) * 100))

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        <StatCard label="Today" value={sessionsToday} />
        <StatCard label="Total" value={totalPomos} />
        <StatCard label="Focus time" value={`${focusMinutes}m`} />
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Daily goal</span>
          <span>{sessionsToday} / {dailyGoal} sessions</span>
        </div>
        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2.5">
        <Icon.Flame className="w-6 h-6 text-amber-500" />
        <div>
          <div className="text-lg font-medium text-gray-900 dark:text-white leading-none">{streak}</div>
          <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">day streak</div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg px-2 py-2.5 text-center">
      <div className="text-lg font-medium text-gray-900 dark:text-white">{value}</div>
      <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}