import test from "node:test";
import assert from "node:assert/strict";
import { createAtlas } from "../ui/atlas.js";

test("atlas renders thumbnails in bounded batches only while visible", () => {
  let draws = 0;
  function element() {
    return {
      hidden: false,
      value: "portrait",
      selectedOptions: [{ textContent: "Ritratto" }],
      setAttribute() {},
      addEventListener() {},
      append() {},
      getContext() {
        return {
          createImageData: (width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }),
          putImageData() { draws++; },
        };
      },
    };
  }
  const elements = new Map();
  const root = element();
  root.hidden = true;
  root.querySelector = selector => {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  };
  const atlas = createAtlas({ document: { createElement: element }, root });
  assert.equal(draws, 1);
  atlas.tick(500);
  assert.equal(draws, 1);
  root.hidden = false;
  atlas.tick(500);
  assert.equal(draws, 6);
  atlas.tick(501);
  assert.equal(draws, 10);
});
