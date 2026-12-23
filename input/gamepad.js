// Standard Gamepad mapping: A 0, B 1, Select/Back 8, Start 9, D-pad 12-15.
export function createGamepadInput() {
  let previous = new Set();
  return gamepads => {
    const pressed = new Set();
    for (const pad of gamepads) {
      if (!pad || pad.mapping !== "standard") continue;
      for (const index of [0, 1, 2, 3, 8, 9, 12, 13, 14, 15]) {
        if (pad.buttons[index]?.pressed) pressed.add(index);
      }
    }
    const justPressed = new Set([...pressed].filter(index => !previous.has(index)));
    previous = pressed;
    return justPressed;
  };
}

export function gamepadDirection(gamepads) {
  for (const pad of gamepads) {
    if (!pad || pad.mapping !== "standard") continue;
    const axis = value => Number.isFinite(value) && Math.abs(value) > 0.18 ? Math.max(-1, Math.min(1, value)) : 0;
    const x = axis(pad.axes?.[0] ?? 0) || Number(!!pad.buttons[15]?.pressed) - Number(!!pad.buttons[14]?.pressed);
    const y = axis(pad.axes?.[1] ?? 0) || Number(!!pad.buttons[13]?.pressed) - Number(!!pad.buttons[12]?.pressed);
    if (x || y) return { x, y };
  }
  return { x: 0, y: 0 };
}
