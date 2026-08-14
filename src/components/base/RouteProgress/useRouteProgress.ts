import { computed, ref } from 'vue';

import type { Router } from 'vue-router';

let isRegistered = false;

export function useRouteProgress(router: Router) {
  const progress = ref(0);
  const shouldShow = ref(false);
  const opacity = ref(1);

  const minVisibleDuration = 300;
  const minFinishDuration = 300;
  const stepInterval = 800;

  const timer = ref<ReturnType<typeof setInterval> | null>(null);
  const timeoutId = ref<ReturnType<typeof setTimeout> | null>(null);
  const startTime = ref(0);

  const isFinished = computed(() => progress.value === 100);

  function runProgress() {
    timer.value = setInterval(() => {
      let increment = 15;

      if (progress.value >= 30 && progress.value < 70) {
        increment = 8;
      } else if (progress.value >= 70) {
        increment = 3;
      }

      progress.value = Math.min(progress.value + increment, 95);

      if (progress.value >= 95) {
        clearInterval(timer.value!);
        timer.value = null;
      }
    }, stepInterval);
  }

  function start() {
    progress.value = 0;
    shouldShow.value = true;
    opacity.value = 1;
    startTime.value = Date.now();

    if (timeoutId.value) clearTimeout(timeoutId.value);
    timeoutId.value = setTimeout(runProgress, 100);
  }

  function finish() {
    progress.value = 100;
    const elapsed = Date.now() - startTime.value;
    const remainingTime = Math.max(minVisibleDuration - elapsed, minFinishDuration);

    setTimeout(() => {
      opacity.value = 0;
      clearInterval(timer.value!);
      clearTimeout(timeoutId.value!);
      setTimeout(() => {
        shouldShow.value = false;
        progress.value = 0;
        opacity.value = 1;
      }, 500);
    }, remainingTime);
  }

  if (!isRegistered) {
    router.beforeEach((_to, _from, next) => {
      start();
      next();
    });

    router.afterEach(() => {
      finish();
    });

    isRegistered = true;
  }

  return {
    progress,
    shouldShow,
    opacity,
    isFinished,
  };
}
