// Pokretanje: npm test (Node 22.6+, bez dodatnih paketa)
import { test } from "node:test";
import assert from "node:assert/strict";
import { sizeWarning } from "../src/lib/stl-slicer-estimate.ts";

test("najveći komad iz jednog dela je 42 × 42 × 50 cm, kako god da je model okrenut", () => {
  for (const size of [[420, 420, 500], [500, 420, 420], [420.00003, 100, 500], [150, 110, 58]]) {
    assert.equal(sizeWarning(size), null, String(size));
  }
  for (const size of [[430, 430, 100], [510, 100, 100], [420, 450, 460]]) {
    assert.match(sizeWarning(size), /42 × 42 × 50 cm/, String(size));
  }
});

test("pogrešne jedinice imaju prednost nad veličinom komada", () => {
  assert.match(sizeWarning([1500, 1100, 580]), /duži od 1 m/);
  assert.match(sizeWarning([0.15, 0.11, 0.06]), /manji od 5 mm/);
});
