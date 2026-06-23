import { useState, useRef, useEffect, useCallback } from 'react'

const MODE_LABELS = {
  work: 'Focus',
  short: 'Short break',
  long: 'Long break',
}

export function useTimer({ settings, onSessionComplete, checkInEnabled, onCheckInDue }) {
  const [mode, setModeState] = useState('work')
  const [timeLeft, setTimeLeft] = useState(settings.workMin * 60)
  const [running, setRunning] = useState(false)
  const [sessionsCompletedToday, setSessionsCompletedToday] = useState(0)

  const intervalRef = useRef(null)
  const checkInTimeoutRef = useRef(null)
  const checkInFiredRef = useRef(false)

  const durationFor = useCallback(
    (m) => {
      if (m === 'work') return settings.workMin * 60
      if (m === 'short') return settings.shortMin * 60
      return settings.longMin * 60
    },
    [settings]
  )

  const currentDuration = durationFor(mode)

  const clearTimers = () => {
    clearInterval(intervalRef.current)
    clearTimeout(checkInTimeoutRef.current)
  }

  const setMode = useCallback(
    (m) => {
      clearTimers()
      setRunning(false)
      checkInFiredRef.current = false
      setModeState(m)
      setTimeLeft(durationFor(m))
    },
    [durationFor]
  )

  const scheduleCheckIn = useCallback(() => {
    if (!checkInEnabled || mode !== 'work') return
    const total = durationFor('work')
    const fireAt = Math.max(10, Math.floor(total / 2))
    checkInTimeoutRef.current = setTimeout(() => {
      checkInFiredRef.current = true
      clearInterval(intervalRef.current)
      setRunning(false)
      onCheckInDue?.()
    }, fireAt * 1000)
  }, [checkInEnabled, mode, durationFor, onCheckInDue])

  const tick = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setRunning(false)
          if (mode === 'work') {
            const nextCount = sessionsCompletedToday + 1
            setSessionsCompletedToday(nextCount)
            onSessionComplete?.()
            const nextMode =
              nextCount % settings.longBreakInterval === 0 ? 'long' : 'short'
            setMode(nextMode)
          } else {
            setMode('work')
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [mode, sessionsCompletedToday, onSessionComplete, setMode, settings.longBreakInterval])

  const start = useCallback(() => {
    if (running) return
    setRunning(true)
    checkInFiredRef.current = false
    scheduleCheckIn()
    tick()
  }, [running, scheduleCheckIn, tick])

  const pause = useCallback(() => {
    clearTimers()
    setRunning(false)
  }, [])

  const toggle = useCallback(() => {
    running ? pause() : start()
  }, [running, pause, start])

  const reset = useCallback(() => {
    clearTimers()
    setRunning(false)
    checkInFiredRef.current = false
    setTimeLeft(durationFor(mode))
  }, [mode, durationFor])

  const skip = useCallback(() => {
    clearTimers()
    setRunning(false)
    if (mode === 'work') {
      const nextCount = sessionsCompletedToday + 1
      setSessionsCompletedToday(nextCount)
      onSessionComplete?.()
      const nextMode = nextCount % settings.longBreakInterval === 0 ? 'long' : 'short'
      setMode(nextMode)
    } else {
      setMode('work')
    }
  }, [mode, sessionsCompletedToday, onSessionComplete, setMode, settings.longBreakInterval])

  const resumeAfterCheckIn = useCallback(
    (stillFocusing) => {
      checkInFiredRef.current = false
      if (stillFocusing) {
        setRunning(true)
        tick()
      }
    },
    [tick]
  )

  useEffect(() => clearTimers, [])

  return {
    mode,
    modeLabel: MODE_LABELS[mode],
    timeLeft,
    running,
    sessionsCompletedToday,
    progress: 1 - timeLeft / currentDuration,
    setMode,
    toggle,
    reset,
    skip,
    resumeAfterCheckIn,
    setTimeLeftDirect: setTimeLeft,
  }
}