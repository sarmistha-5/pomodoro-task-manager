import { useState, useEffect, useCallback, useRef } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTimer } from './hooks/useTimer'
import { playAlarm, requestNotificationPermission, showBrowserNotification } from './utils/sound'

import Timer from './components/Timer'
import StatsBar from './components/StatsBar'
import TaskList from './components/TaskList'
import Analytics from './components/Analytics'
import Badges from './components/Badges'
import Settings from './components/Settings'
import CheckInModal from './components/CheckInModal'
import Toast from './components/Toast'

const DEFAULT_SETTINGS = {
  workMin: 25,
  shortMin: 5,
  longMin: 15,
  longBreakInterval: 4,
  dailyGoal: 8,
  notifyEnabled: true,
  checkInEnabled: true,
  sound: 'chime',
  volume: 60,
}

const TABS = ['tasks', 'stats', 'badges', 'settings']

function getTodayKey() {
  return new Date().toISOString().slice(0, 10)
}

export default function App() {
  const [settings, setSettings] = useLocalStorage('pomodoro:settings', DEFAULT_SETTINGS)
  const [tasks, setTasks] = useLocalStorage('pomodoro:tasks', [])
  const [activeTaskId, setActiveTaskId] = useLocalStorage('pomodoro:activeTaskId', null)
  const [totalPomos, setTotalPomos] = useLocalStorage('pomodoro:totalPomos', 0)
  const [weekData, setWeekData] = useLocalStorage('pomodoro:weekData', [0, 0, 0, 0, 0, 0, 0])
  const [streakInfo, setStreakInfo] = useLocalStorage('pomodoro:streak', { count: 0, lastActiveDate: null })
  const [storedTodayKey, setStoredTodayKey] = useLocalStorage('pomodoro:todayKey', '')
  const [sessionsToday, setSessionsToday] = useLocalStorage('pomodoro:sessionsToday', 0)
  const [darkMode, setDarkMode] = useLocalStorage('pomodoro:darkMode', false)

  const [activeTab, setActiveTab] = useState('tasks')
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '' })
  const toastTimeoutRef = useRef(null)

  // Apply dark mode class to <html>
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Request browser notification permission on first load
  useEffect(() => {
    requestNotificationPermission()
  }, [])

  // Reset today's session count when the date changes
  useEffect(() => {
    const today = getTodayKey()
    if (storedTodayKey !== today) {
      setStoredTodayKey(today)
      setSessionsToday(0)
    }
  }, [storedTodayKey, setStoredTodayKey, setSessionsToday])

  const bumpStreak = useCallback(() => {
    const today = getTodayKey()
    setStreakInfo((prev) => {
      if (prev.lastActiveDate === today) return prev
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const wasYesterday = prev.lastActiveDate === yesterday.toISOString().slice(0, 10)
      return {
        count: wasYesterday ? prev.count + 1 : 1,
        lastActiveDate: today,
      }
    })
  }, [setStreakInfo])

  const showToast = useCallback((message) => {
    setToast({ visible: true, message })
    clearTimeout(toastTimeoutRef.current)
    toastTimeoutRef.current = setTimeout(
      () => setToast((t) => ({ ...t, visible: false })),
      3500
    )
  }, [])

  const handleSessionComplete = useCallback(() => {
    setTotalPomos((n) => n + 1)
    setSessionsToday((n) => n + 1)
    setWeekData((prev) => {
      const next = [...prev]
      next[new Date().getDay()] += 1
      return next
    })
    bumpStreak()
    if (activeTaskId !== null) {
      setTasks((prev) =>
        prev.map((t) => (t.id === activeTaskId ? { ...t, pomos: t.pomos + 1 } : t))
      )
    }
    playAlarm(settings.sound, settings.volume)
    if (settings.notifyEnabled) {
      showToast('Focus session complete')
      showBrowserNotification('Pomodoro complete', 'Time for a break.')
    }
  }, [activeTaskId, setTasks, setTotalPomos, setSessionsToday, setWeekData, bumpStreak, settings, showToast])

  const handleCheckInDue = useCallback(() => {
    setCheckInOpen(true)
    // Notify even when tab is in background
    showBrowserNotification(
      '👀 Still focusing?',
      'Your Pomodoro timer is paused — switch back to confirm.'
    )
    // Soft ping so user hears it even in another tab
    playAlarm('chime', 40)
  }, [])

  const timer = useTimer({
    settings,
    onSessionComplete: handleSessionComplete,
    checkInEnabled: settings.checkInEnabled,
    onCheckInDue: handleCheckInDue,
  })

  const handleCheckInRespond = (stillFocusing) => {
    setCheckInOpen(false)
    timer.resumeAfterCheckIn(stillFocusing)
  }

  // Live tab title — visible from any other browser tab
  useEffect(() => {
    const fmt = (s) =>
      Math.floor(s / 60).toString().padStart(2, '0') +
      ':' +
      (s % 60).toString().padStart(2, '0')

    if (checkInOpen) {
      document.title = '👀 Still focusing? — Pomodoro'
    } else if (timer.running) {
      document.title = `${fmt(timer.timeLeft)} — Pomodoro`
    } else if (timer.timeLeft === 0) {
      document.title = '✅ Session complete! — Pomodoro'
    } else {
      document.title = 'Pomodoro Task Manager'
    }
  }, [checkInOpen, timer.running, timer.timeLeft])

  const handleAddTask = ({ text, priority, est, due }) => {
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), text, done: false, pomos: 0, priority, est, due, note: '' },
    ])
  }

  const handleToggleDone = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
    if (activeTaskId === id) {
      const task = tasks.find((t) => t.id === id)
      if (task && !task.done) setActiveTaskId(null)
    }
  }

  const handleSetActive = (id) => {
    setActiveTaskId((prev) => (prev === id ? null : id))
  }

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    if (activeTaskId === id) setActiveTaskId(null)
  }

  const handleSaveNote = (id, note) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, note } : t)))
  }

  const focusMinutes = Math.round(sessionsToday * settings.workMin)
  const tasksCompleted = tasks.filter((t) => t.done).length

  const badgeStats = {
    totalPomos,
    streak: streakInfo.count,
    sessionsCompletedToday: sessionsToday,
    dailyGoal: settings.dailyGoal,
    tasksCompleted,
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_360px]">

          <div className="p-6 border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-700 flex flex-col items-center gap-5">
            <Timer
              mode={timer.mode}
              modeLabel={timer.modeLabel}
              timeLeft={timer.timeLeft}
              running={timer.running}
              progress={timer.progress}
              onSetMode={timer.setMode}
              onToggle={timer.toggle}
              onReset={timer.reset}
              onSkip={timer.skip}
              onOpenSettings={() => setActiveTab('settings')}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
            />
            <Toast message={toast.message} visible={toast.visible} />
            <StatsBar
              sessionsToday={sessionsToday}
              totalPomos={totalPomos}
              focusMinutes={focusMinutes}
              dailyGoal={settings.dailyGoal}
              streak={streakInfo.count}
            />
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="flex border-b border-gray-100 dark:border-gray-700">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 text-xs px-1 py-2 capitalize border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-purple-500 text-gray-900 dark:text-white font-medium'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'tasks' && (
              <TaskList
                tasks={tasks}
                activeTaskId={activeTaskId}
                onAddTask={handleAddTask}
                onToggleDone={handleToggleDone}
                onSetActive={handleSetActive}
                onDeleteTask={handleDeleteTask}
                onSaveNote={handleSaveNote}
              />
            )}
            {activeTab === 'stats' && (
              <Analytics weekData={weekData} workMinutes={settings.workMin} />
            )}
            {activeTab === 'badges' && <Badges stats={badgeStats} />}
            {activeTab === 'settings' && (
              <Settings
                settings={settings}
                onChange={(next) => {
                  setSettings(next)
                  if (!timer.running) {
                    const seconds =
                      timer.mode === 'work'
                        ? next.workMin * 60
                        : timer.mode === 'short'
                        ? next.shortMin * 60
                        : next.longMin * 60
                    timer.setTimeLeftDirect(seconds)
                  }
                }}
              />
            )}
          </div>

        </div>
      </div>
      <CheckInModal open={checkInOpen} onRespond={handleCheckInRespond} />
    </div>
  )
}