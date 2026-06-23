import { Icon } from './Icon'
import { BADGES } from '../utils/badges'

const BADGE_ICONS = {
  first: Icon.Seedling,
  flame: Icon.Flame,
  calendar: Icon.Calendar,
  trophy: Icon.Trophy,
  target: Icon.Target,
  check: Icon.Check,
}

export default function Badges({ stats }) {
  return (
    <div>
      <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
        Achievements
      </div>
      <div className="grid grid-cols-2 gap-2">
        {BADGES.map((badge) => {
          const earned = badge.test(stats)
          const IconComponent = BADGE_ICONS[badge.icon]
          return (
            <div
              key={badge.id}
              className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg text-center transition-opacity ${
                earned
                  ? 'bg-purple-50 dark:bg-purple-900/30 opacity-100'
                  : 'bg-gray-50 dark:bg-gray-700 opacity-40'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${earned ? 'text-purple-700 dark:text-purple-400' : 'text-gray-400 dark:text-gray-500'}`} />
              <span className={`text-[10px] font-medium ${earned ? 'text-purple-900 dark:text-purple-300' : 'text-gray-500 dark:text-gray-400'}`}>
                {badge.name}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}