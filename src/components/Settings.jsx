import { playAlarm } from '../utils/sound'

export default function Settings({ settings, onChange }) {
  const update = (key, value) => onChange({ ...settings, [key]: value })

  const previewSound = (sound) => {
    update('sound', sound)
    playAlarm(sound, settings.volume)
  }

  return (
    <div className="flex flex-col gap-3">
      <Section title="Durations (minutes)">
        <Row label="Focus">
          <NumberInput value={settings.workMin} onChange={(v) => update('workMin', v)} min={1} max={90} />
        </Row>
        <Row label="Short break">
          <NumberInput value={settings.shortMin} onChange={(v) => update('shortMin', v)} min={1} max={30} />
        </Row>
        <Row label="Long break">
          <NumberInput value={settings.longMin} onChange={(v) => update('longMin', v)} min={1} max={60} />
        </Row>
        <Row label="Daily goal (sessions)">
          <NumberInput value={settings.dailyGoal} onChange={(v) => update('dailyGoal', v)} min={1} max={20} />
        </Row>
      </Section>

      <Section title="Notifications & sound">
        <Row label="Browser notification">
          <input
            type="checkbox"
            checked={settings.notifyEnabled}
            onChange={(e) => update('notifyEnabled', e.target.checked)}
            className="w-[18px] h-[18px] accent-purple-600"
          />
        </Row>
        <Row label="Alarm sound">
          <select
            value={settings.sound}
            onChange={(e) => previewSound(e.target.value)}
            className="text-xs px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 w-28"
          >
            <option value="chime">Chime</option>
            <option value="bell">Bell</option>
            <option value="digital">Digital</option>
            <option value="none">None</option>
          </select>
        </Row>
        <Row label="Volume">
          <div className="flex items-center gap-2">
            <input
              type="range" min={0} max={100} step={1}
              value={settings.volume}
              onChange={(e) => update('volume', Number(e.target.value))}
              className="w-24 accent-purple-600"
            />
            <span className="text-xs text-gray-500 dark:text-gray-400 w-7">{settings.volume}</span>
          </div>
        </Row>
      </Section>

      <Section title="Focus check-ins">
        <Row label="Enable mid-session check-in">
          <input
            type="checkbox"
            checked={settings.checkInEnabled}
            onChange={(e) => update('checkInEnabled', e.target.checked)}
            className="w-[18px] h-[18px] accent-purple-600"
          />
        </Row>
      </Section>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {title}
      </div>
      {children}
    </div>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-sm text-gray-800 dark:text-gray-200">{label}</label>
      {children}
    </div>
  )
}

function NumberInput({ value, onChange, min, max }) {
  return (
    <input
      type="number" value={value} min={min} max={max} step={1}
      onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
      className="w-16 text-sm px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
    />
  )
}