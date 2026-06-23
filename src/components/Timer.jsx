import { Icon } from './Icon'

const RADIUS = 88
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const MODE_COLORS = {
  work: '#7F77DD',
  short: '#1D9E75',
  long: '#378ADD',
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function Timer({
  mode, modeLabel, timeLeft, running, progress,
  onSetMode, onToggle, onReset, onSkip, onOpenSettings,
  darkMode, onToggleDarkMode,
}) {
  const dashOffset = CIRCUMFERENCE * (1 - progress)
  const ringColor = MODE_COLORS[mode]

  return (
    <div className="flex flex-col items-center gap-5 w-full">

      {/* Top row: mode tabs + dark mode toggle + settings */}
      <div className="flex justify-between items-center w-full">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          {[['work', 'Focus'], ['short', 'Short'], ['long', 'Long']].map(([value, label]) => (
            <button
              key={value}
              onClick={() => onSetMode(value)}
              className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${
                mode === value
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-500'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-base"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <Icon.Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Ring */}
      <div className="relative w-52 h-52">
        <svg className="-rotate-90 w-52 h-52" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="#E5E7EB"
            strokeWidth="8" className="dark:stroke-gray-600" />
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-medium tracking-tight text-gray-900 dark:text-white">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{modeLabel}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button onClick={onSkip} aria-label="Skip session"
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <Icon.SkipForward className="w-4 h-4" />
        </button>
        <button onClick={onToggle} aria-label={running ? 'Pause' : 'Play'}
          className="w-14 h-14 rounded-full border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 flex items-center justify-center text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 active:scale-95 transition-all shadow-sm">
          {running ? <Icon.Pause className="w-5 h-5" /> : <Icon.Play className="w-5 h-5 ml-0.5" />}
        </button>
        <button onClick={onReset} aria-label="Reset"
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <Icon.Reset className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}