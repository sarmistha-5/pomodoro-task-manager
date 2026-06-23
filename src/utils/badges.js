export const BADGES = [
  {
    id: 'first',
    name: 'First pomodoro',
    icon: 'first',
    test: (stats) => stats.totalPomos >= 1,
  },
  {
    id: 'ten',
    name: '10 pomodoros',
    icon: 'flame',
    test: (stats) => stats.totalPomos >= 10,
  },
  {
    id: 'streak3',
    name: '3-day streak',
    icon: 'calendar',
    test: (stats) => stats.streak >= 3,
  },
  {
    id: 'streak7',
    name: '7-day streak',
    icon: 'trophy',
    test: (stats) => stats.streak >= 7,
  },
  {
    id: 'goal',
    name: 'Hit daily goal',
    icon: 'target',
    test: (stats) => stats.sessionsCompletedToday >= stats.dailyGoal,
  },
  {
    id: 'taskmaster',
    name: '5 tasks done',
    icon: 'check',
    test: (stats) => stats.tasksCompleted >= 5,
  },
]