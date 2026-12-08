let sharedCtx: AudioContext | null = null;
let isBackgroundSuspended = false;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (
    !isBackgroundSuspended &&
    sharedCtx.state === 'suspended' &&
    (typeof document === 'undefined' || document.visibilityState === 'visible')
  ) {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function unlockAudio(): void {
  isBackgroundSuspended = false;
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export function suspendAudioForBackground(): void {
  isBackgroundSuspended = true;
  if (sharedCtx && sharedCtx.state === 'running') {
    sharedCtx.suspend().catch(() => {});
  }
}

export function resumeAudioFromBackground(): void {
  isBackgroundSuspended = false;
  if (sharedCtx && sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
}
