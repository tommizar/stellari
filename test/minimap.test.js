import test from "node:test";
import assert from "node:assert/strict";
import { ContextMinimap } from "../ui/ContextMinimap.js";

test("minimap skips unchanged positions and updates after movement", () => {
  let position = { x: .5, y: .5 };
  let renders = 0;
  const minimap = {
    lastDraw: 0,
    lastPosition: "110,62",
    store: { data: { minimap: "full" }, getContext: () => ({ position }) },
    render() {
      renders++;
      this.lastPosition = `${Math.round(position.x * 220)},${Math.round(position.y * 124)}`;
    },
  };
  ContextMinimap.prototype.tick.call(minimap, 200);
  assert.equal(renders, 0);
  position = { x: .6, y: .5 };
  ContextMinimap.prototype.tick.call(minimap, 400);
  assert.equal(renders, 1);
  ContextMinimap.prototype.tick.call(minimap, 600);
  assert.equal(renders, 1);
});
