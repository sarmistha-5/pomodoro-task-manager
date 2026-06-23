const FREQUENCIES = {
  chime: 880,
  bell: 660,
  digital: 1200,
}

const WAVEFORMS = {
  chime: 'sine',
  bell: 'sine',
  digital: 'square',
}

let audioCtx = null

function getContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    audioCtx = new AudioContextClass()
  }
  return audioCtx
}

export function playAlarm(soundChoice, volume = 60) {
  if (soundChoice === 'none') return
  try {
    const ctx = getContext()
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.frequency.value = FREQUENCIES[soundChoice] ?? FREQUENCIES.chime
    oscillator.type = WAVEFORMS[soundChoice] ?? 'sine'
    gain.gain.value = (volume / 100) * 0.18
    oscillator.start()
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
    oscillator.stop(ctx.currentTime + 0.6)
  } catch (err) {
    console.error('Could not play alarm sound:', err)
  }
}

export function requestNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve('unsupported')
  if (Notification.permission === 'granted') return Promise.resolve('granted')
  if (Notification.permission === 'denied') return Promise.resolve('denied')
  return Notification.requestPermission()
}

export function showBrowserNotification(title, body) {
  if (!('Notification' in window)) return
  if (Notification.permission === 'granted') {
    new Notification(title, { body })
  }
}