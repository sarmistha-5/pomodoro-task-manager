import { Icon } from './Icon'

export default function Toast({ message, visible }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-2 rounded-lg transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <Icon.Bell className="w-3.5 h-3.5" />
      <span>{message}</span>
    </div>
  )
}