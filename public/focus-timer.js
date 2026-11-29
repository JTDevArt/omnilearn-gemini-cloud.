import { recordActivity } from './learning-activity.js';

export const durations = { focus: 25 * 60, break: 5 * 60 };

function millisecondsLeft(timer, now) {
  const value = timer.running ? timer.deadline - now : timer.milliseconds ?? timer.seconds * 1000;
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function remaining(timer, now = Date.now()) {
  return Math.ceil(millisecondsLeft(timer, now) / 1000);
}

export function transition(timer, action, now = Date.now()) {
  const next = { mode: 'focus', seconds: durations.focus, running: false, ...timer };
  if (Number.isInteger(action) && action >= 1 && action <= 120) {
    return { mode: 'focus', seconds: action * 60, totalSeconds: action * 60, focusSeconds: action * 60, running: false };
  }
  if (action === 'focus' || action === 'break') {
    const custom = next.focusSeconds;
    const seconds = action === 'focus' ? custom ?? durations.focus : durations.break;
    return { mode: action, seconds, running: false,
      ...(custom ? { focusSeconds: custom, ...(action === 'focus' ? { totalSeconds: custom } : {}) } : {}) };
  }
  if (action === 'reset') {
    const reset = { mode: next.mode, seconds: next.totalSeconds ?? durations[next.mode], running: false };
    if (next.totalSeconds) reset.totalSeconds = next.totalSeconds;
    if (next.focusSeconds) reset.focusSeconds = next.focusSeconds;
    return reset;
  }
  const left = millisecondsLeft(next, now);
  next.seconds = Math.ceil(left / 1000);
  if (action === 'pause') {
    next.running = false;
    next.milliseconds = left;
  }
  if (action === 'start' && left > 0 && !next.running) {
    next.startedAt ??= now;
    next.running = true;
    next.deadline = now + left;
  }
  if (!left) {
    next.running = false;
    next.milliseconds = 0;
  }
  return next;
}

export function settleFocusTimer(snapshot, now = Date.now()) {
  const timer = snapshot.profile.focusTimer;
  if (!timer?.running || !Number.isFinite(timer.deadline) || timer.deadline > now) return false;
  snapshot.profile.focusTimer = { ...transition(timer, 'tick', now), completed: true };
  if (timer.mode === 'focus') {
    const total = timer.totalSeconds ?? durations.focus;
    snapshot.activity = recordActivity(snapshot.activity, {
      id: 'focus:' + (timer.startedAt ?? timer.deadline - total * 1000),
      type: 'focus',
      minutes: total / 60
    }, timer.deadline);
  }
  return true;
}

export function mountTimer(host, api, onComplete = () => {}) {
  let timer = api.snapshot().profile.focusTimer ?? transition({}, 'tick');
  let saving = false;
  host.innerHTML = `<div class="timer-face">
    <div><span data-mode></span><p data-clock role="timer" aria-label="Sisa waktu fokus"></p></div>
    <button type="button" class="primary timer-toggle" data-timer="toggle">Mulai</button>
    </div><progress class="timer-progress" max="100" value="0" aria-label="Progres sesi"></progress>
    <form class="timer-duration"><label>Durasi fokus (menit) <input name="minutes" type="number" min="1" max="120" required></label>
    <button type="submit">Atur</button></form>
    <div class="panel-actions timer-modes"><button type="button" data-timer="focus">Fokus</button>
    <button type="button" data-timer="break">Istirahat 5 menit</button><button type="button" data-timer="reset">Reset</button></div>
    <p data-timer-status role="status"></p>`;
  const status = host.querySelector('[data-timer-status]');
  const clock = host.querySelector('[data-clock]');
  const modeLabel = host.querySelector('[data-mode]');
  const toggle = host.querySelector('[data-timer=toggle]');
  const progress = host.querySelector('progress');
  const form = host.querySelector('form');
  const minutes = form.elements.minutes;

  function draw() {
    const seconds = remaining(timer);
    const total = timer.totalSeconds ?? durations[timer.mode];
    const nextTime = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    if (clock.textContent !== nextTime) clock.textContent = nextTime;
    clock.setAttribute('aria-label', timer.mode === 'break' ? 'Sisa waktu istirahat' : 'Sisa waktu fokus');
    modeLabel.textContent = timer.mode === 'break' ? 'Waktu istirahat' : 'Sesi fokus';
    const paused = timer.startedAt !== undefined || seconds < total;
    const label = timer.running ? 'Jeda' : seconds === 0 ? 'Mulai lagi' : paused ? 'Lanjutkan' : 'Mulai';
    if (toggle.textContent !== label) toggle.textContent = label;
    progress.value = Math.min(100, Math.max(0, (1 - millisecondsLeft(timer, Date.now()) / (total * 1000)) * 100));
    minutes.disabled = timer.running || saving;
    form.querySelector('button').disabled = minutes.disabled;
    for (const mode of ['focus', 'break']) {
      const button = host.querySelector(`[data-timer=${mode}]`);
      button.disabled = saving || timer.running;
      button.setAttribute('aria-pressed', String(mode === timer.mode));
    }
    host.querySelector('[data-timer=reset]').disabled = saving;
  }

  async function update(action) {
    if (saving) return;
    saving = true;
    let completed = false;
    try {
      await api.updateDashboard(snapshot => {
        const now = Date.now();
        completed = settleFocusTimer(snapshot, now);
        const active = snapshot.profile.focusTimer;
        if (action !== undefined && !completed) {
          const nextAction = action === 'toggle' ? active?.running ? 'pause' : 'start' : action;
          const initial = nextAction === 'start' && remaining(active ?? timer, now) === 0
            ? transition(active, 'reset', now) : active;
          snapshot.profile.focusTimer = transition(initial, nextAction, now);
        }
      });
      timer = api.snapshot().profile.focusTimer ?? timer;
      if (completed) onComplete();
      status.textContent = timer.completed ? 'Sesi selesai.' : '';
      if ((typeof action === 'number' || action === 'focus') && timer.mode === 'focus') {
        minutes.value = String((timer.totalSeconds ?? durations.focus) / 60);
      }
    } catch (error) {
      timer = api.snapshot().profile.focusTimer ?? timer;
      status.textContent = 'Timer belum tersimpan. ' + error.message;
    } finally {
      saving = false;
      draw();
    }
  }
  const tick = () => {
    if (timer.running && remaining(timer) === 0) void update();
    draw();
  };
  host.onclick = event => {
    const action = event.target.closest('[data-timer]')?.dataset.timer;
    if (action) void update(action);
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (form.reportValidity()) void update(minutes.valueAsNumber);
  };
  minutes.value = String((timer.focusSeconds ?? timer.totalSeconds ?? durations.focus) / 60);
  if (timer.completed) status.textContent = 'Sesi selesai.';
  tick();
  const interval = setInterval(() => {
    if (!host.isConnected) clearInterval(interval);
    else tick();
  }, 250);
}
