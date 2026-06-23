import { Icon } from './Icon'

export default function CheckInModal({ open, onRespond }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-72 text-center shadow-lg border border-gray-100 dark:border-gray-700">

        {/* Pulsing ring — grabs attention when user returns to tab */}
        <div className="relative w-14 h-14 mx-auto mb-3 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-purple-200 dark:bg-purple-700 animate-ping opacity-60" />
          <span className="relative w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
            <Icon.Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </span>
        </div>

        <div className="text-base font-medium text-gray-900 dark:text-white mb-1">Still focusing?</div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Timer paused — mid-session check-in</div>
        <div className="text-[11px] text-gray-400 dark:text-gray-500 mb-5">
          This also appeared as a desktop notification
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onRespond(true)}
            className="flex-1 text-xs font-medium px-3 py-2 rounded-lg border border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
          >
            ✅ Yes, continue
          </button>
          <button
            onClick={() => onRespond(false)}
            className="flex-1 text-xs font-medium px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            ⏸ Pause
          </button>
        </div>
      </div>
    </div>
  )
}