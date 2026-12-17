import assert from "node:assert/strict";
import test from "node:test";
import { carouselIndex } from "../app/components/carousel-index.mjs";

test("carousel navigation wraps in both directions", () => {
  assert.equal(carouselIndex(0, -1, 5), 4);
  assert.equal(carouselIndex(4, 1, 5), 0);
});
