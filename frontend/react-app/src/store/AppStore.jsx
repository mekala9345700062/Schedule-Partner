import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createSeedState } from '../lib/seed';
import { toDayKey } from '../lib/dates';
import { downloadEventICS } from '../lib/ics';
import { useToast } from './ToastStore';

const STORAGE_KEY = 'schedule_partner_react_v1';
const AppContext = createContext(null);

function createFallbackState() {
  return {
    user: null,
    onboarded: false,
    permissions: { notifications: true, calendar: true },
    ...createSeedState(),
  };
}

/**
 * Merge whatever is in localStorage with the expected shape, so old or partial
 * saves can never crash the dashboard.
 */
function loadState() {
  const fallback = createFallbackState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return fallback;
    return {
      user: typeof saved.user === 'string' && saved.user.trim() ? saved.user : null,
      onboarded: Boolean(saved.onboarded),
      permissions: { ...fallback.permissions, ...(saved.permissions || {}) },
      events: Array.isArray(saved.events) ? saved.events : fallback.events,
      pending: Array.isArray(saved.pending) ? saved.pending : fallback.pending,
      history: Array.isArray(saved.history) ? saved.history : fallback.history,
    };
  } catch {
    return fallback;
  }
}

function byStart(a, b) {
  return new Date(a.start).getTime() - new Date(b.start).getTime();
}

export function AppProvider({ children }) {
  const { pushToast } = useToast();
  const [state, setState] = useState(loadState);
  const [today, setToday] = useState(() => toDayKey());

  const eventsRef = useRef(state.events);
  const firedRef = useRef(new Set());
  const alertsEnabledRef = useRef(state.permissions.notifications);

  useEffect(() => {
    eventsRef.current = state.events;
  }, [state.events]);

  useEffect(() => {
    alertsEnabledRef.current = state.permissions.notifications;
  }, [state.permissions.notifications]);

  // Persist every change (static UI: localStorage is the only backend).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage can be unavailable in private mode; the UI still works */
    }
  }, [state]);

  // Keep "today" correct if the app stays open over midnight or comes back from sleep.
  useEffect(() => {
    const sync = () => setToday((current) => {
      const next = toDayKey();
      return next === current ? current : next;
    });
    const timer = window.setInterval(sync, 30000);
    const onVisibility = () => {
      if (!document.hidden) sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const notify = useCallback(
    (title, body, type = 'info', extra = {}) => {
      pushToast({ title, body, type, ...extra });
      if (
        alertsEnabledRef.current &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body, silent: true });
        } catch {
          /* some browsers only allow notifications from a service worker */
        }
      }
    },
    [pushToast]
  );

  const todayEvents = useMemo(
    () => state.events.filter((event) => event.dayKey === today).sort(byStart),
    [state.events, today]
  );

  const lockedEvents = useMemo(
    () =>
      state.events
        .filter((event) => event.dayKey !== today)
        .sort((a, b) => (a.dayKey < b.dayKey ? 1 : -1) || byStart(a, b)),
    [state.events, today]
  );

  const stats = useMemo(() => {
    const total = todayEvents.length;
    const complete = todayEvents.filter((event) => event.status === 'complete').length;
    const incomplete = total - complete;
    const pctComplete = total === 0 ? 0 : Math.round((complete / total) * 100);
    return {
      total,
      complete,
      incomplete,
      pctComplete,
      pctIncomplete: total === 0 ? 0 : 100 - pctComplete,
    };
  }, [todayEvents]);

  const pending = useMemo(
    () => [...state.pending].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)),
    [state.pending]
  );

  const isLocked = useCallback((event) => event?.dayKey !== today, [today]);

  const login = useCallback(
    (username) => {
      const name = username.trim() || 'mekala';
      setState((current) => ({ ...current, user: name }));
      pushToast({
        title: `👋 Welcome, ${name}`,
        body: 'Your workspace is ready.',
        type: 'success',
        duration: 3500,
      });
      return name;
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setState((current) => ({ ...current, user: null }));
  }, []);

  const savePermissions = useCallback(
    async (permissions) => {
      setState((current) => ({ ...current, permissions, onboarded: true }));
      alertsEnabledRef.current = permissions.notifications;

      if (permissions.notifications && 'Notification' in window && Notification.permission === 'default') {
        try {
          const result = await Notification.requestPermission();
          if (result !== 'granted') {
            pushToast({
              title: '🔕 Browser alerts blocked',
              body: 'In-app reminders still work; enable notifications in your browser settings to get system alerts.',
              type: 'warn',
            });
          }
        } catch {
          /* ignore unsupported permission prompts */
        }
      }
    },
    [pushToast]
  );

  const addEvent = useCallback(
    (payload) => {
      const event = {
        ...payload,
        id: `ev-${Date.now()}`,
        dayKey: today,
      };
      setState((current) => ({ ...current, events: [...current.events, event] }));
      notify(
        '📅 Event Scheduled',
        `"${event.title}" added with 5-minute and deadline alerts.`,
        'success'
      );
    },
    [today, notify]
  );

  const updateEvent = useCallback(
    (payload) => {
      const existing = state.events.find((event) => event.id === payload.id);
      if (!existing) return false;
      if (existing.dayKey !== today) {
        notify(
          '🔒 Edit Window Closed',
          `"${existing.title}" belongs to a previous day and can no longer be edited.`,
          'warn'
        );
        return false;
      }
      setState((current) => ({
        ...current,
        events: current.events.map((event) =>
          event.id === payload.id ? { ...event, ...payload, dayKey: event.dayKey } : event
        ),
      }));
      notify('✏️ Event Updated', `"${payload.title}" has been updated.`, 'success');
      return true;
    },
    [state.events, today, notify]
  );

  const setEventStatus = useCallback(
    (id, status) => {
      const event = state.events.find((item) => item.id === id);
      if (!event) return false;
      if (event.dayKey !== today) {
        notify(
          '🔒 Edit Window Closed',
          `"${event.title}" is from a previous day and can no longer be changed.`,
          'warn'
        );
        return false;
      }
      if (event.status === status) return true;
      setState((current) => ({
        ...current,
        events: current.events.map((item) => (item.id === id ? { ...item, status } : item)),
      }));
      notify(
        status === 'complete' ? '✅ Added to Complete List' : '⏳ Moved to Incomplete List',
        `"${event.title}" marked ${status === 'complete' ? 'complete' : 'incomplete'} for today.`,
        status === 'complete' ? 'success' : 'warn'
      );
      return true;
    },
    [state.events, today, notify]
  );

  const deleteEvent = useCallback(
    (id) => {
      const event = state.events.find((item) => item.id === id);
      if (!event) return;
      if (event.dayKey !== today) {
        notify('🔒 Locked Event', 'Previous-day events are read-only. Use "Clear past events" to remove them.', 'warn');
        return;
      }
      if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
      setState((current) => ({
        ...current,
        events: current.events.filter((item) => item.id !== id),
      }));
      notify('🗑️ Event Removed', `"${event.title}" was deleted from your schedule.`);
    },
    [state.events, today, notify]
  );

  const clearPastEvents = useCallback(() => {
    const pastCount = state.events.filter((event) => event.dayKey !== today).length;
    if (!pastCount) return;
    if (!window.confirm(`Remove ${pastCount} locked event${pastCount === 1 ? '' : 's'} from previous days?`)) {
      return;
    }
    setState((current) => ({
      ...current,
      events: current.events.filter((event) => event.dayKey === today),
    }));
    notify('🗑️ Past Events Cleared', `${pastCount} locked record${pastCount === 1 ? '' : 's'} removed.`);
  }, [state.events, today, notify]);

  const addPending = useCallback(
    (payload) => {
      const task = { ...payload, id: `pen-${Date.now()}` };
      setState((current) => ({ ...current, pending: [...current.pending, task] }));
      notify('📌 Pending Task Added', `Deadline reminder set for "${task.title}".`, 'warn');
    },
    [notify]
  );

  const completePending = useCallback(
    (id) => {
      const task = state.pending.find((item) => item.id === id);
      setState((current) => ({
        ...current,
        pending: current.pending.filter((item) => item.id !== id),
      }));
      if (task) {
        notify('✅ Pending Task Cleared', `"${task.title}" is no longer on the pending list.`, 'success');
      }
    },
    [state.pending, notify]
  );

  const remindPending = useCallback(
    (id) => {
      const task = state.pending.find((item) => item.id === id);
      if (!task) return;
      notify('📌 Pending Task Alert', `"${task.title}" is approaching its deadline.`, 'warn');
    },
    [state.pending, notify]
  );

  const promptDeadline = useCallback(
    (id) => {
      const event = state.events.find((item) => item.id === id);
      if (!event) return;
      if (event.dayKey !== today) {
        notify('🔒 Edit Window Closed', `"${event.title}" is locked because its day has ended.`, 'warn');
        return;
      }
      if (event.status === 'complete') {
        notify('✅ Already Completed', `"${event.title}" is already in your complete list.`, 'success');
        return;
      }
      pushToast({
        title: `⏰ Deadline reached: ${event.title}`,
        body: 'Did you complete this task? It stays incomplete if you do not answer.',
        type: 'warn',
        duration: 12000,
        actions: [
          {
            label: 'Complete',
            tone: 'complete',
            onClick: () => setEventStatus(event.id, 'complete'),
          },
          {
            label: 'Incomplete',
            tone: 'incomplete',
            onClick: () => setEventStatus(event.id, 'incomplete'),
          },
        ],
      });
    },
    [state.events, today, notify, pushToast, setEventStatus]
  );

  const exportEvent = useCallback(
    (id) => {
      const event = state.events.find((item) => item.id === id);
      if (!event) return;
      try {
        downloadEventICS(event);
        notify('📅 Calendar Event Exported', `"${event.title}" downloaded as an .ics file.`, 'success');
      } catch (error) {
        notify('Could not export event', error.message || 'Check the event dates and try again.', 'warn');
      }
    },
    [state.events, notify]
  );

  const testFiveMinuteAlert = useCallback(() => {
    const next = todayEvents.find((event) => event.status === 'incomplete') || todayEvents[0];
    notify(
      '⏰ 5-Minute Reminder',
      next ? `"${next.title}" starts in 5 minutes!` : 'Your next scheduled task starts in 5 minutes.',
      'warn'
    );
  }, [todayEvents, notify]);

  const testDeadlinePrompt = useCallback(() => {
    const target =
      todayEvents.find((event) => event.status === 'incomplete') || todayEvents[0] || state.events[0];
    if (!target) {
      notify('Nothing to prompt', 'Add an event first, then try the deadline prompt.', 'warn');
      return;
    }
    if (target.dayKey !== today) {
      notify('🔒 Only today can be prompted', 'The first event in your list is locked; add a task for today.', 'warn');
      return;
    }
    promptDeadline(target.id);
  }, [todayEvents, state.events, today, notify, promptDeadline]);

  const simulateNight = useCallback(() => {
    const current = stats;
    const body =
      current.total === 0
        ? 'No targets were scheduled today. Plan three small tasks for tomorrow and start fresh.'
        : current.pctComplete === 100
          ? '100% completed today! Amazing discipline.'
          : `You finished ${current.pctComplete}% of today’s targets. Rest well and come back stronger tomorrow!`;
    notify(
      '🌙 Nightly Performance Summary',
      body,
      current.pctComplete === 100 && current.total > 0 ? 'success' : 'warn'
    );
  }, [stats, notify]);

  // Lightweight reminder engine: fires the four alerts promised by the UI while the tab is open.
  useEffect(() => {
    const check = () => {
      if (!alertsEnabledRef.current || document.hidden) return;
      const now = Date.now();
      const todayKey = toDayKey();

      const fire = (event, kind, targetTime, title, body, extra) => {
        const delta = now - targetTime;
        if (delta < 0 || delta >= 60000) return;
        const key = `${event.id}:${kind}:${todayKey}`;
        if (firedRef.current.has(key)) return;
        firedRef.current.add(key);
        notify(title, body, 'warn', extra);
      };

      for (const event of eventsRef.current) {
        if (event.dayKey !== todayKey || event.status === 'complete') continue;
        const start = new Date(event.start).getTime();
        const deadline = new Date(event.deadline).getTime();
        if (Number.isNaN(start) || Number.isNaN(deadline)) continue;

        fire(event, 'start-5', start - 5 * 60000, '⏰ 5-Minute Reminder', `"${event.title}" starts in 5 minutes.`);
        fire(event, 'start', start, '▶️ Task Starting Now', `"${event.title}" is scheduled to start now.`);
        fire(
          event,
          'deadline-5',
          deadline - 5 * 60000,
          '⏳ Deadline in 5 Minutes',
          `"${event.title}" reaches its deadline in 5 minutes.`
        );
        fire(event, 'deadline', deadline, '⏰ Deadline Reached', `Did you complete "${event.title}"?`, {
          duration: 12000,
          actions: [
            {
              label: 'Complete',
              tone: 'complete',
              onClick: () => setEventStatus(event.id, 'complete'),
            },
            {
              label: 'Incomplete',
              tone: 'incomplete',
              onClick: () => setEventStatus(event.id, 'incomplete'),
            },
          ],
        });
      }
    };

    check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [notify, setEventStatus]);

  const value = {
    state,
    today,
    todayEvents,
    lockedEvents,
    pending,
    stats,
    isLocked,
    login,
    logout,
    savePermissions,
    addEvent,
    updateEvent,
    setEventStatus,
    deleteEvent,
    clearPastEvents,
    addPending,
    completePending,
    remindPending,
    promptDeadline,
    exportEvent,
    testFiveMinuteAlert,
    testDeadlinePrompt,
    simulateNight,
    notify,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}
