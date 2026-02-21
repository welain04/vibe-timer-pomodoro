(function () {
  const setupEl = document.getElementById('setup');
  const timerEl = document.getElementById('timer');
  const workInput = document.getElementById('work-min');
  const restInput = document.getElementById('rest-min');
  const startBtn = document.getElementById('start-btn');
  const phaseEl = document.getElementById('phase');
  const displayEl = document.getElementById('display');
  const pauseBtn = document.getElementById('pause-btn');
  const resetBtn = document.getElementById('reset-btn');
  const errorToast = document.getElementById('error-toast');

  let state = {
    mode: 'work',
    remaining: 0,
    workMin: 25,
    restMin: 5,
    intervalId: null,
    paused: false
  };

  function showError(msg) {
    errorToast.textContent = msg;
    errorToast.classList.remove('hidden');
    setTimeout(() => errorToast.classList.add('hidden'), 4000);
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function showNotification(title, body) {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  }

  async function requestNotificationPermission() {
    if (!('Notification' in window)) {
      showError('Уведомления не работают в Live Preview. Откройте страницу в Chrome или Edge через localhost.');
      return false;
    }
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') {
      showError('Уведомления заблокированы. Разрешите их в настройках браузера.');
      return false;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      showError('Уведомления отклонены. Таймер будет работать без них.');
      return false;
    }
    return true;
  }

  function setTimerMode(mode) {
    state.mode = mode;
    timerEl.dataset.mode = mode;
  }

  function switchPhase() {
    if (state.mode === 'work') {
      setTimerMode('rest');
      state.remaining = state.restMin * 60;
      phaseEl.textContent = 'Отдых';
      showNotification('Время отдыхать', `Отдых ${state.restMin} мин`);
    } else {
      setTimerMode('work');
      state.remaining = state.workMin * 60;
      phaseEl.textContent = 'Работа';
      showNotification('Время работать', `Работа ${state.workMin} мин`);
    }
  }

  function tick() {
    if (state.paused) return;
    state.remaining--;
    displayEl.textContent = formatTime(state.remaining);
    if (state.remaining <= 0) {
      switchPhase();
    }
  }

  function startInterval() {
    if (state.intervalId) return;
    state.intervalId = setInterval(tick, 1000);
  }

  function stopInterval() {
    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
  }

  function goToTimer() {
    setupEl.classList.add('hidden');
    timerEl.classList.remove('hidden');
  }

  function goToSetup() {
    stopInterval();
    setupEl.classList.remove('hidden');
    timerEl.classList.add('hidden');
  }

  function validateInputs() {
    const work = parseInt(workInput.value, 10);
    const rest = parseInt(restInput.value, 10);
    if (isNaN(work) || work < 1 || work > 1000) {
      showError('Работа: введите число от 1 до 1000');
      return false;
    }
    if (isNaN(rest) || rest < 1 || rest > 1000) {
      showError('Отдых: введите число от 1 до 1000');
      return false;
    }
    return { work, rest };
  }

  startBtn.addEventListener('click', async () => {
    const valid = validateInputs();
    if (!valid) return;

    state.workMin = valid.work;
    state.restMin = valid.rest;
    state.mode = 'work';
    state.remaining = state.workMin * 60;
    state.paused = false;

    await requestNotificationPermission();

    setTimerMode('work');
    phaseEl.textContent = 'Работа';
    displayEl.textContent = formatTime(state.remaining);
    goToTimer();
    startInterval();
  });

  function adjustValue(input, delta) {
    const val = parseInt(input.value, 10) || 0;
    const newVal = Math.max(1, Math.min(1000, val + delta));
    input.value = newVal;
  }

  document.getElementById('work-minus').addEventListener('click', () => adjustValue(workInput, -1));
  document.getElementById('work-plus').addEventListener('click', () => adjustValue(workInput, 1));
  document.getElementById('rest-minus').addEventListener('click', () => adjustValue(restInput, -1));
  document.getElementById('rest-plus').addEventListener('click', () => adjustValue(restInput, 1));

  pauseBtn.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseBtn.textContent = state.paused ? 'Продолжить' : 'Пауза';
    if (state.paused) {
      stopInterval();
    } else {
      startInterval();
    }
  });

  resetBtn.addEventListener('click', () => {
    goToSetup();
    pauseBtn.textContent = 'Пауза';
  });

  workInput.addEventListener('input', () => {
    const v = workInput.value;
    if (v && (parseInt(v, 10) < 1 || parseInt(v, 10) > 1000)) {
      workInput.setCustomValidity('От 1 до 1000');
    } else {
      workInput.setCustomValidity('');
    }
  });

  restInput.addEventListener('input', () => {
    const v = restInput.value;
    if (v && (parseInt(v, 10) < 1 || parseInt(v, 10) > 1000)) {
      restInput.setCustomValidity('От 1 до 1000');
    } else {
      restInput.setCustomValidity('');
    }
  });
})();
