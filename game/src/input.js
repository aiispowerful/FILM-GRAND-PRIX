// Keyboard and mouse/pointer controls for MENISCUS.

export const ACTION_CONFIRM = 1 << 0;
export const ACTION_PAUSE = 1 << 1;
export const ACTION_RESTART = 1 << 2;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let pointerActive = false;
  let pointerY = 0;

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) {
      if (e.code === 'Space' || e.code === 'Enter') actions |= ACTION_CONFIRM;
      if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
      if (e.code === 'KeyR') actions |= ACTION_RESTART;
    }
    keys.add(e.code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.height) return;
    pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 top .. +1 bottom
  }

  function onPointerDown(e) {
    pointerActive = true;
    updatePointer(e);
    actions |= ACTION_CONFIRM;
  }

  function onPointerMove(e) {
    if (pointerActive) updatePointer(e);
  }

  function onPointerUp() {
    pointerActive = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return {
    controls() {
      let throttle = 0;
      if (keys.has('ArrowRight') || keys.has('KeyD')) throttle += 1;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) throttle -= 1;

      let latInput = 0;
      if (keys.has('ArrowUp') || keys.has('KeyW')) latInput += 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) latInput -= 1;

      if (pointerActive && Math.abs(pointerY) > 0.14) {
        latInput = -Math.max(-1, Math.min(1, pointerY * 1.4));
      }

      const boost = keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || pointerActive;
      return { throttle, latInput, boost };
    },
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
  };
}
