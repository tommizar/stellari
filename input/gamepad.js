// Standard Gamepad mapping: Select/Back 8, Start 9, D-pad 12-15, B 1.
export function createGamepadInput() {
  let previous = new Set();
  return gamepads => {
    const pressed = new Set();
    for (const pad of gamepads) {
      if (!pad || pad.mapping !== "standard") continue;
      for (const index of [1, 8, 9, 12, 13, 14, 15]) {
        if (pad.buttons[index]?.pressed) pressed.add(index);
      }
    }
    const justPressed = new Set([...pressed].filter(index => !previous.has(index)));
    previous = pressed;
    return justPressed;
  };
}
