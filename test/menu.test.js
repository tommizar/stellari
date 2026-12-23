import test from "node:test";
import assert from "node:assert/strict";
import { createStartMenu } from "../ui/start-menu.js";
import { createGamepadInput, gamepadDirection } from "../input/gamepad.js";

test("Start menu opens, navigates, closes and restores focus", () => {
  const document = { activeElement: null };
  function element(id, textContent = "") {
    return {
      id, textContent, hidden: false, attributes: {}, listeners: {},
      setAttribute(name, value) { this.attributes[name] = value; },
      addEventListener(name, callback) { this.listeners[name] = callback; },
      focus() { document.activeElement = this; },
      closest() { return null; },
    };
  }
  const root = element("menu");
  root.hidden = true;
  const opener = element("start");
  opener.focus();
  const tabs = ["Mappa Multiverso", "Atlante", "Modifiche Navicella", "Musiche", "Opzioni"]
    .map((label, index) => element(`tab-${index}`, label));
  const panel = element("panel");
  const heading = element("heading");
  const closeButton = element("close");
  closeButton.tabIndex = 0;
  root.querySelectorAll = () => [closeButton, ...tabs];
  let opens = 0;
  const menu = createStartMenu({ root, tabs, panel, heading, closeButton, document, onOpen: () => opens++ });

  menu.toggle();
  assert.equal(menu.isOpen(), true);
  assert.equal(opens, 1);
  assert.equal(document.activeElement, tabs[0]);
  menu.navigate(-1);
  assert.equal(heading.textContent, "Opzioni");
  assert.equal(panel.attributes["aria-labelledby"], tabs[4].id);
  assert.equal(tabs[4].attributes["aria-selected"], "true");
  menu.openSection(0);
  menu.handleKey({ key: "ArrowRight", preventDefault() {} }, { allowTabNavigation: false });
  assert.equal(heading.textContent, "Mappa Multiverso");
  menu.navigate(-1);
  let prevented = false;
  menu.handleKey({ key: "Tab", shiftKey: false, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(document.activeElement, closeButton);
  closeButton.listeners.click();
  assert.equal(menu.isOpen(), false);
  assert.equal(document.activeElement, opener);
  menu.toggle();
  assert.equal(document.activeElement, tabs[4]);
  menu.toggle();
  assert.equal(menu.isOpen(), false);
});

test("gamepad supports action, analog movement, deadzone and D-pad", () => {
  const read = createGamepadInput();
  const pad = { mapping: "standard", buttons: Array.from({ length: 16 }, () => ({ pressed: false })), axes: [.4, -.5] };
  pad.buttons[0].pressed = true;
  assert.ok(read([pad]).has(0));
  assert.deepEqual(gamepadDirection([pad]), { x: .4, y: -.5 });
  pad.axes = [.1, 0];
  pad.buttons[15].pressed = true;
  assert.deepEqual(gamepadDirection([pad]), { x: 1, y: 0 });
});

test("standard gamepad buttons trigger only on a new press", () => {
  const read = createGamepadInput();
  const pad = { mapping: "standard", buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
  pad.buttons[9].pressed = true;
  assert.deepEqual([...read([pad])], [9]);
  assert.deepEqual([...read([pad])], []);
  pad.buttons[9].pressed = false;
  read([pad]);
  pad.buttons[8].pressed = true;
  assert.deepEqual([...read([pad])], [8]);
  assert.deepEqual([...read([{ ...pad, mapping: "" }])], []);
});

test("extra gamepad face buttons do not trigger commands", () => {
  const read = createGamepadInput();
  const pad = { mapping: "standard", buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
  pad.buttons[2].pressed = true;
  pad.buttons[3].pressed = true;
  assert.deepEqual([...read([pad])], []);
});
