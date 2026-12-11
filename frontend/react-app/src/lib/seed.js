import { atTime, shiftDays, toDayKey } from './dates';

/**
 * Sample data for the static prototype. Created relative to the current day so
 * the dashboard always has something meaningful to show on first launch.
 */
export function createSeedState() {
  const today = new Date();
  const yesterday = shiftDays(today, -1);
  const todayKey = toDayKey(today);
  const yesterdayKey = toDayKey(yesterday);

  const events = [
    {
      id: 'ev-1',
      title: 'Morning Team Standup',
      start: atTime(9, 30, today),
      deadline: atTime(10, 0, today),
      target: 'Morning Target',
      status: 'complete',
      dayKey: todayKey,
    },
    {
      id: 'ev-2',
      title: 'Prepare Weekly Project Report',
      start: atTime(11, 0, today),
      deadline: atTime(13, 0, today),
      target: 'Morning Target',
      status: 'complete',
      dayKey: todayKey,
    },
    {
      id: 'ev-3',
      title: 'Client Proposal Review',
      start: atTime(14, 30, today),
      deadline: atTime(16, 0, today),
      target: 'Afternoon Target',
      status: 'incomplete',
      dayKey: todayKey,
    },
    {
      id: 'ev-4',
      title: 'Wrap-up & Next Day Planning',
      start: atTime(17, 30, today),
      deadline: atTime(18, 0, today),
      target: 'Evening Target',
      status: 'incomplete',
      dayKey: todayKey,
    },
    {
      id: 'ev-prev',
      title: 'Yesterday Audit Summary (Locked)',
      start: atTime(15, 0, yesterday),
      deadline: atTime(16, 30, yesterday),
      target: 'Afternoon Target',
      status: 'incomplete',
      dayKey: yesterdayKey,
    },
  ];

  const pending = [
    {
      id: 'pen-1',
      title: 'Submit Monthly Expense Sheet',
      deadline: atTime(19, 0, today),
    },
    {
      id: 'pen-2',
      title: 'Update Q4 Milestone Tracker',
      deadline: atTime(20, 30, today),
    },
  ];

  const history = [80, 65, 90, 75, 100, 70].map((pct, index) => ({
    dayKey: toDayKey(shiftDays(today, index - 6)),
    pct,
    done: Math.round(pct / 10),
  }));

  return { events, pending, history };
}
