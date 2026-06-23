import { useState } from 'react'
import { Icon } from './Icon'

const PRIORITY_STYLES = {
  high: 'bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  medium: 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  low: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
}

function formatDue(dateStr) {
  if (!dateStr) return null
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function TaskList({
  tasks, activeTaskId, onAddTask, onToggleDone,
  onSetActive, onDeleteTask, onSaveNote,
}) {
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('medium')
  const [estimate, setEstimate] = useState(1)
  const [due, setDue] = useState('')

  const activeTask = tasks.find((t) => t.id === activeTaskId)

  const handleAdd = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onAddTask({ text: trimmed, priority, est: estimate, due })
    setText('')
    setDue('')
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="What are you working on?"
          className="flex-1 min-w-0 text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 focus:border-purple-400"
        />
        <button onClick={handleAdd} aria-label="Add task"
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
          <Icon.Plus className="w-4 h-4 text-gray-700 dark:text-gray-300" />
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <select value={priority} onChange={(e) => setPriority(e.target.value)}
          className="text-xs px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200">
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input type="number" min={1} max={12} value={estimate}
          onChange={(e) => setEstimate(Number(e.target.value))}
          title="Estimated pomodoros"
          className="w-16 text-xs px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200" />
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)}
          className="text-xs px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200" />
      </div>

      {activeTask && (
        <span className="self-start text-xs font-medium text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/30 px-3 py-1 rounded-full">
          Working on: {activeTask.text}
        </span>
      )}

      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
        {tasks.length === 0 && (
          <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
            No tasks yet — add one above
          </div>
        )}
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            isActive={task.id === activeTaskId}
            onToggleDone={() => onToggleDone(task.id)}
            onSetActive={() => onSetActive(task.id)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}
      </div>

      {activeTask && (
        <div>
          <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
            Session notes
          </div>
          <textarea
            value={activeTask.note || ''}
            onChange={(e) => onSaveNote(activeTask.id, e.target.value)}
            placeholder="Jot down what you did this session..."
            className="w-full min-h-[70px] text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-y focus:outline-none focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800"
          />
        </div>
      )}
    </div>
  )
}

function TaskItem({ task, isActive, onToggleDone, onSetActive, onDelete }) {
  return (
    <div
      onClick={onSetActive}
      className={`flex items-start gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors group ${
        isActive
          ? 'border-purple-300 dark:border-purple-600 bg-purple-50 dark:bg-purple-900/20'
          : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600'
      } ${task.done ? 'opacity-50' : ''}`}
    >
      <button
        onClick={(e) => { e.stopPropagation(); onToggleDone() }}
        aria-label={task.done ? 'Mark as not done' : 'Mark as done'}
        className={`mt-0.5 w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center ${
          task.done ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300 dark:border-gray-500'
        }`}
      >
        {task.done && <Icon.Check className="w-2.5 h-2.5 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className={`text-sm text-gray-900 dark:text-white ${task.done ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
          {task.text}
        </div>
        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
          </span>
          <span className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-0.5">
            {task.pomos}/{task.est} <Icon.Flame className="w-2.5 h-2.5" />
          </span>
          {task.due && (
            <span className="text-[10px] text-gray-400 dark:text-gray-500 flex items-center gap-0.5">
              <Icon.Calendar className="w-2.5 h-2.5" />
              {formatDue(task.due)}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onDelete() }}
        aria-label="Delete task"
        className="opacity-0 group-hover:opacity-100 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-opacity"
      >
        <Icon.Trash className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}