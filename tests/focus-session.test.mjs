import assert from 'node:assert/strict';
import test from 'node:test';
import { remaining, settleFocusTimer, transition } from '../public/focus-timer.js';
import { dashboardMetrics } from '../public/dashboard-metrics.js';

test('a custom focus session preserves subsecond timing through pause and resume', () => {
  const at = 1_800_000_000_000;
  const ready = transition({}, 15, at);
  const running = transition(ready, 'start', at);
  assert.equal(remaining(running, at), 900);
  const paused = transition(running, 'pause', at + 1_200);
  assert.equal(remaining(JSON.parse(JSON.stringify(paused)), at + 50_000), 899);
  const resumed = transition(paused, 'start', at + 50_000);
  assert.equal(resumed.deadline, at + 948_800);
  assert.equal(remaining(transition(resumed, 'reset', at + 51_000)), 900);
  assert.equal(remaining(transition(transition(paused, 'break', at), 'focus', at), at), 900);
});

test('an elapsed timer is credited exactly once after reload and uses the deadline', () => {
  const at = Date.parse('2026-11-29T16:55:00Z');
  const profile = { focusTimer: transition(transition({}, 1, at), 'start', at) };
  const snapshot = { profile, activity: { events: [] } };
  assert.equal(settleFocusTimer(snapshot, at + 59_999), false);
  assert.equal(settleFocusTimer(snapshot, at + 12 * 60_000), true);
  assert.equal(settleFocusTimer(snapshot, at + 13 * 60_000), false);
  assert.equal(profile.focusTimer.running, false);
  assert.equal(snapshot.activity.events.length, 1);
  assert.deepEqual(
    snapshot.activity.events.map(({ type, at, day, minutes }) => ({ type, at, day, minutes })),
    [{ type: 'focus', at: at + 60_000, day: '2026-11-29', minutes: 1 }]
  );
});

test('a break never adds to study activity and older paused timers still resume', () => {
  const at = 1_800_000_000_000;
  const profile = { focusTimer: transition(transition({}, 'break', at), 'start', at) };
  const snapshot = { profile, activity: { events: [] } };
  assert.equal(settleFocusTimer(snapshot, at + 300_000), true);
  assert.equal(snapshot.activity.events.length, 0);
  assert.equal(transition({ mode: 'focus', seconds: 800, running: false }, 'start', at).deadline, at + 800_000);
});

test('study duration counts completed focus minutes and period filters the daily chart', () => {
  const timestamp = Date.parse('2026-11-29T15:00:00Z');
  const items = [{ id: 'source', subject: 'Sains' }];
  const activity = { events: [
    { type: 'lesson', day: '2026-11-29', at: timestamp },
    { type: 'focus', day: '2026-11-16', at: timestamp - 13 * 86400000, minutes: 15 },
    { type: 'focus', day: '2026-11-29', at: timestamp + 10, minutes: 5 },
    { type: 'break', day: '2026-11-29', at: timestamp - 10, minutes: 5 }
  ] };
  const result = dashboardMetrics(items, {}, activity, timestamp + 10, 14);
  assert.equal(result.materials, 1);
  assert.equal(result.focusMinutes, 20);
  assert.deepEqual(result.week[0], { day: '2026-11-16', count: 1 });
  assert.equal(result.week.length, 14);
  assert.equal(result.recent[0].at, timestamp + 10);
});
