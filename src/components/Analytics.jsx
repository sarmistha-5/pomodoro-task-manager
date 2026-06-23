const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Analytics({ weekData, workMinutes }) {
  const max = Math.max(...weekData, 1)
  const today = new Date().getDay()
  const total = weekData.reduce((a, b) => a + b, 0)
  const bestIdx = weekData.indexOf(Math.max(...weekData))
  const bestDay = Math.max(...weekData) > 0 ? DAY_NAMES[bestIdx] : '-'
  const avgPerDay = (total / 7).toFixed(1)
  const weekHours = ((total * workMinutes) / 60).toFixed(1)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
          Weekly sessions
        </div>
        <div className="flex flex-col gap-1.5">
          {weekData.map((value, i) => {
            const pct = Math.round((value / max) * 100)
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[11px] text-gray-400 dark:text-gray-500 w-3">{DAY_LABELS[i]}</span>
                <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: i === today ? '#7F77DD' : '#C9C5F2',
                    }}
                  />
                </div>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 w-3 text-right">{value}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
          Insights
        </div>
        <div className="grid grid-cols-2 gap-2">
          <InsightCard label="Best day" value={bestDay} />
          <InsightCard label="Avg / day" value={avgPerDay} />
        </div>
        <InsightCard label="Total hours this week" value={`${weekHours}h`} full />
      </div>
    </div>
  )
}

function InsightCard({ label, value, full }) {
  return (
    <div className={`bg-gray-50 dark:bg-gray-700 rounded-lg px-3 py-2.5 text-center ${full ? 'mt-2' : ''}`}>
      <div className="text-lg font-medium text-gray-900 dark:text-white">{value}</div>
      <div className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}