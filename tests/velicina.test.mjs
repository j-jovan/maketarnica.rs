// Pokretanje: npm test (Node 22.6+, bez dodatnih paketa)
import { test } from "node:test";
import assert from "node:assert/strict";
import { sizeWarning } from "../src/lib/stl-slicer-estimate.ts";

test("najveći komad iz jednog dela, kako god da je model okrenut", () => {
  const fits = {
    fdm: [[420, 420, 500], [500, 420, 420], [420.00003, 100, 500]],
    sla: [[298, 164, 300], [300, 298, 164], [150, 110, 58]],
  };
  const tooBig = {
    fdm: [[430, 430, 100], [510, 100, 100], [420, 450, 460]],
    sla: [[165, 200, 165], [301, 100, 100], [299, 164, 299]],
  };
  const text = { fdm: /42 × 42 × 50 cm, pa ga na FDM-u/, sla: /16,4 × 29,8 × 30 cm, pa ga od smole/ };
  for (const process of ["fdm", "sla"]) {
    for (const size of fits[process]) assert.equal(sizeWarning(size, process), null, `${process} ${size}`);
    for (const size of tooBig[process]) assert.match(sizeWarning(size, process), text[process], `${process} ${size}`);
  }
});

test("pogrešne jedinice imaju prednost nad veličinom komada", () => {
  assert.match(sizeWarning([1500, 1100, 580], "fdm"), /duži od 1 m/);
  assert.match(sizeWarning([0.15, 0.11, 0.06], "sla"), /manji od 5 mm/);
});
