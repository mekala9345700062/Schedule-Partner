# Schedule Partner — React Static UI

A static, front-end-only rebuild of the original `index.html` prototype using **React 19 + Vite**.
No backend, no API keys — all data lives in the browser's `localStorage`.

## Run it

```bash
npm install
npm run dev
```

Open the printed URL (usually http://localhost:5173).

Sign in with **any username** — the password field is only for show.

Production build:

```bash
npm run build
npm run preview
```

> The build uses `base: './'`, so it can be served from any subfolder. Opening `dist/index.html`
> directly through `file://` will not work because browsers block ES modules on `file://`;
> use `npm run preview` (or any static server) instead.

## What's in the box

| Screen | Notes |
| --- | --- |
| Splash / Login | Returns straight to the workspace for an already-onboarded user. |
| Permissions | Notification + calendar preferences, persisted. Reopen any time from the topbar pill. |
| Dashboard | Today-only donut, smart reminders, module hub with live counts. |
| Events | Table of today + locked previous days, add/edit/delete, deadline prompt, `.ics` export. |
| Targets | Morning / Afternoon / Evening columns for today's events. |
| Complete / Incomplete | Today's items plus a locked "earlier days" section (read-only). |
| Pending Work | Carry-over tasks with deadline alerts and completion. |
| Day Feedback | Live completion score and nightly motivational message. |
| Weekly Tracking | 7-day chart, average, best day, completed count, weekly feedback. |

## Behaviour that differs from the prototype (on purpose)

- **Today is actually today.** All dashboard / list totals filter by `dayKey`, so the seeded
  locked event no longer drags today's percentage down.
- **The one-day edit window is enforced everywhere.** Locked rows cannot be toggled, edited,
  deleted or completed through the deadline prompt. Use *Clear past events* on the Events page
  to remove old records.
- **Saved state is merged with defaults**, so an old/partial `localStorage` payload can't break
  the UI.
- **Notification preferences survive a reload**; the switches open with the saved values.
- **No raw HTML injection.** React escapes event titles automatically.
- **Real reminder scheduler.** While the tab is open, alerts fire 5 minutes before start, at
  start, 5 minutes before the deadline, and at the deadline (with Complete / Incomplete actions).
- **Validated forms** — the deadline cannot be earlier than the start.
- **Proper `.ics` export** with `UID`, `DTSTAMP`, text escaping and CRLF line endings.

## Data

`localStorage` key: `schedule_partner_react_v1`

To reset to the demo data, open DevTools console:

```js
localStorage.removeItem('schedule_partner_react_v1');
location.reload();
```

The weekly history (previous six days) is seeded sample data and labelled as such in the chart.

## Project structure

```
src/
  App.jsx                  splash, login, shell and routing
  main.jsx
  styles.css               design system + layout (ported from the prototype)
  components/
    Donut.jsx  EventModal.jsx  Logo.jsx  Modal.jsx
    PendingModal.jsx  PermissionsModal.jsx  Topbar.jsx
  lib/
    content.js             quotes, target column names
    dates.js               local-date helpers
    ics.js                 calendar export
    seed.js                demo data relative to today
  pages/
    Dashboard.jsx  Events.jsx  Targets.jsx  StatusListPage.jsx
    Pending.jsx  Feedback.jsx  Tracking.jsx
  store/
    AppStore.jsx           state, persistence, actions, reminder engine
    ToastStore.jsx         toast/notification host
```

## Limitations (static UI)

- Browser notifications need permission and a secure context (`localhost` counts). If your
  browser blocks them, in-app toasts still work.
- Reminders only run while the page is open; a real deployment would need a service worker or
  push server.
- One user, one browser — there is no auth or sync.
