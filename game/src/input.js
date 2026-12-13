// Input: the pointer aims, the keyboard plays. A held click selects a card and a
// second click aims it; number keys play a card at the aimed enemy; E ends the turn.
// One-shot presses are queued as bit flags so a press between frames is never lost.

export const ACTION_CONFIRM = 1;
export const ACTION_END_TURN = 2;
export const ACTION_NEW_RUN = 4;
export const ACTION_SKIP = 8;
export const ACTION_REST = 16;
export const ACTION_UPGRADE = 32;
export const ACTION_LEAVE = 64;
export const ACTION_REMOVE = 128;

export function createInput(target) {
  let actions = 0;
  let pointer = { x: 0, y: 0, clicked: false };
  const held = [];

  window.addEventListener('keydown', (event) => {
    switch (event.code) {
      case 'Space':
      case 'Enter':
        if (!event.repeat) actions |= ACTION_CONFIRM;
        break;
      case 'KeyE':
        if (!event.repeat) actions |= ACTION_END_TURN;
        break;
      case 'KeyN':
        if (!event.repeat) actions |= ACTION_NEW_RUN;
        break;
      case 'KeyS':
        if (!event.repeat) actions |= ACTION_SKIP;
        break;
      case 'KeyH':
        if (!event.repeat) actions |= ACTION_REST;
        break;
      case 'KeyU':
        if (!event.repeat) actions |= ACTION_UPGRADE;
        break;
      case 'KeyL':
        if (!event.repeat) actions |= ACTION_LEAVE;
        break;
      case 'KeyR':
        if (!event.repeat) actions |= ACTION_REMOVE;
        break;
      default:
        if (/^Digit[1-9]$/.test(event.code)) {
          const n = Number(event.code.slice(5)) - 1;
          if (!held.includes(n)) held.push(n);
        }
        break;
    }
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (/^Digit[1-9]$/.test(event.code)) {
      const n = Number(event.code.slice(5)) - 1;
      const at = held.indexOf(n);
      if (at !== -1) held.splice(at, 1);
    }
  });
  target.addEventListener('pointermove', (event) => {
    const rect = target.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 1280;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 720;
  });
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 1280;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 720;
    pointer.clicked = true;
  });

  return {
    pointer() {
      return pointer;
    },
    takeClick() {
      const clicked = pointer.clicked;
      pointer.clicked = false;
      return clicked;
    },
    takeNumber() {
      return held.length > 0 ? held[held.length - 1] : -1;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
