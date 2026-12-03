// Keyboard and mouse/pointer controls for world select and pseudo-3D chase-cam racing.

export const ACTION_CONFIRM = 1 << 0;
export const ACTION_BACK = 1 << 1;
export const ACTION_RESTART = 1 << 2;
export const ACTION_LEFT = 1 << 3;
export const ACTION_RIGHT = 1 << 4;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let pointerActive = false;
  let pointerX = 0;

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) {
      if (e.code === 'Enter' || e.code === 'Space') actions |= ACTION_CONFIRM;
      if (e.code === 'Escape') actions |= ACTION_BACK;
      if (e.code === 'KeyR') actions |= ACTION_RESTART;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowUp') actions |= ACTION_LEFT;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowDown') actions |= ACTION_RIGHT;
    }
    keys.add(e.code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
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
      let steer = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) steer -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) steer += 1;
      if (pointerActive && Math.abs(pointerX) > 0.12) {
        steer = Math.max(-1, Math.min(1, pointerX * 1.4));
      }
      const dive = keys.has('KeyW') || keys.has('ArrowUp');
      const brake = keys.has('KeyS') || keys.has('ArrowDown');
      const boost = keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || pointerActive;
      return { steer, dive, brake, boost };
    },
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
  };
}
