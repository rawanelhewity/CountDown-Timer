(function () {
  const input = document.getElementById("time");
  const startPauseBtn = document.getElementById("startPause");
  const resetBtn = document.getElementById("reset");
  const display = document.getElementById("display");
  const beep = document.getElementById("beep");

  let intervalId = null;
  let endTimeMs = null;
  let remainingSeconds = 0;
  let running = false;

  function parseTimeToSeconds(value) {
    const m = value.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const mins = Number(m[1]);
    const secs = Number(m[2]);
    if (secs > 59) return null;
    return mins * 60 + secs;
  }

  function formatSeconds(s) {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function updateDisplay(sec) {
    display.textContent = formatSeconds(sec);
    document.title = `${formatSeconds(sec)} – TimeMaster`;
    if (sec > 0 && sec <= 10) {
      display.classList.add("danger");
    } else {
      display.classList.remove("danger");
    }
  }

  function tick() {
    const now = Date.now();
    const diff = Math.max(0, Math.round((endTimeMs - now) / 1000));
    remainingSeconds = diff;
    updateDisplay(remainingSeconds);

    if (diff <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      running = false;
      startPauseBtn.textContent = "Start";
      input.disabled = false;
      resetBtn.disabled = false;
      display.classList.add("flash");

      try {
        beep.currentTime = 0;
        beep.play().catch(() => {});
      } catch (e) {}

      setTimeout(() => {
        alert("Time is up!");
        beep.pause();
        beep.currentTime = 0;
      }, 100);
    }
  }

  function start() {
    const parsed = parseTimeToSeconds(input.value);
    if (parsed === null || parsed <= 0) {
      input.focus();
      input.select();
      return;
    }

    const baseSeconds = remainingSeconds > 0 ? remainingSeconds : parsed;
    remainingSeconds = baseSeconds;

    endTimeMs = Date.now() + baseSeconds * 1000;
    updateDisplay(baseSeconds);

    intervalId = setInterval(tick, 200);
    running = true;
    startPauseBtn.textContent = "Pause";
    input.disabled = true;
    resetBtn.disabled = false;
    display.classList.remove("flash");
  }

  function pause() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }

    if (endTimeMs) {
      remainingSeconds = Math.max(
        0,
        Math.round((endTimeMs - Date.now()) / 1000)
      );
      updateDisplay(remainingSeconds);
    }
    running = false;
    startPauseBtn.textContent = "Start";
    input.disabled = true;
    resetBtn.disabled = false;
  }

  function reset() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    running = false;
    endTimeMs = null;
    remainingSeconds = 0;
    updateDisplay(0);
    startPauseBtn.textContent = "Start";
    input.disabled = false;
    resetBtn.disabled = true;
    display.classList.remove("danger", "flash");
    document.title = "TimeMaster – Countdown Timer";
  }

  startPauseBtn.addEventListener("click", () => {
    if (!running) start();
    else pause();
  });

  resetBtn.addEventListener("click", reset);

  input.addEventListener("blur", () => {
    const val = input.value.trim();
    if (!val) return;
    const s = parseTimeToSeconds(val);
    if (s !== null) input.value = formatSeconds(s);
  });

  updateDisplay(0);
})();
