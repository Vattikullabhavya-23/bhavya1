const focusInput = document.getElementById('focusInput');
const breakInput = document.getElementById('breakInput');
const timeDisplay = document.getElementById('timeDisplay');
const modeLabel = document.getElementById('modeLabel');
const progressBar = document.getElementById('progressBar');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

let timerState = {
  mode: 'focus',
  remainingMs: 25 * 60 * 1000,
  isRunning: false,
  intervalId: null,
  totalMs: 25 * 60 * 1000,
};

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(timerState.remainingMs);
  modeLabel.textContent = timerState.mode === 'focus' ? 'Focus Session' : 'Break Time';
  const progressPercent = (timerState.remainingMs / timerState.totalMs) * 100;
  progressBar.style.width = `${Math.max(0, progressPercent)}%`;
}

function playAlert() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4);

  gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.5);
}

function switchMode() {
  const nextMode = timerState.mode === 'focus' ? 'break' : 'focus';
  const nextDuration = nextMode === 'focus'
    ? Number(focusInput.value) * 60 * 1000
    : Number(breakInput.value) * 60 * 1000;

  timerState.mode = nextMode;
  timerState.remainingMs = nextDuration;
  timerState.totalMs = nextDuration;
  updateDisplay();
  playAlert();
}

function tick() {
  timerState.remainingMs -= 1000;
  updateDisplay();

  if (timerState.remainingMs <= 0) {
    clearInterval(timerState.intervalId);
    timerState.isRunning = false;
    switchMode();
  }
}

function startTimer() {
  if (timerState.isRunning) return;

  if (timerState.remainingMs <= 0) {
    resetTimer();
  }

  timerState.isRunning = true;
  timerState.intervalId = setInterval(tick, 1000);
}

function pauseTimer() {
  if (!timerState.isRunning) return;
  clearInterval(timerState.intervalId);
  timerState.isRunning = false;
}

function resetTimer() {
  pauseTimer();
  const focusDuration = Number(focusInput.value) * 60 * 1000;
  const breakDuration = Number(breakInput.value) * 60 * 1000;

  timerState.mode = 'focus';
  timerState.remainingMs = focusDuration;
  timerState.totalMs = focusDuration;
  timerState.intervalId = null;
  updateDisplay();
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

[focusInput, breakInput].forEach((input) => {
  input.addEventListener('change', () => {
    if (!timerState.isRunning) {
      resetTimer();
    }
  });
});

updateDisplay();
