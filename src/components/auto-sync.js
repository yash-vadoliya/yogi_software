/**
 * Lightweight background auto-refresh helper for keeping Desktop PCs and Mobile App synchronized.
 */
(function attachYogiAutoSync(global) {
  function startYogiAutoSync({ intervalMs = 10000, cooldownMs = 2000, onSync }) {
    if (typeof onSync !== 'function') return () => {};

    let isRunning = false;
    let lastStartedAt = 0;

    async function trigger(force = false) {
      if (isRunning || document.hidden) return;
      const now = Date.now();
      if (!force && now - lastStartedAt < cooldownMs) return;

      isRunning = true;
      lastStartedAt = now;
      try {
        await onSync();
      } catch {
        // Keep background polling silent on transient network errors
      } finally {
        isRunning = false;
      }
    }

    const timer = setInterval(() => {
      trigger(false);
    }, intervalMs);

    const handleVisible = () => {
      if (!document.hidden) trigger(false);
    };

    const handleFocus = () => {
      trigger(false);
    };

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('focus', handleFocus);

    return function stopAutoSync() {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('focus', handleFocus);
    };
  }

  function computeDataSignature(data) {
    try {
      return JSON.stringify(data);
    } catch {
      return String(Date.now());
    }
  }

  global.startYogiAutoSync = startYogiAutoSync;
  global.computeDataSignature = computeDataSignature;
})(window);
