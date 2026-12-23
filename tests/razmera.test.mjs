// Pokretanje: npm test (Node 22.6+, bez dodatnih paketa)
import { test } from "node:test";
import assert from "node:assert/strict";
import { ELEMENTS, SCALES, onModel } from "../src/lib/razmera.ts";
import { computeProjectQuote } from "../src/lib/quote-engine.ts";

const [wall, column, railing] = ELEMENTS;
const verdicts = (element) => SCALES.map((s) => onModel(element, s).verdict);

test("proces po razmeri, sa vrednostima tačno na granici", () => {
  assert.deepEqual(verdicts(wall), ["FDM", "FDM", "FDM", "SLA"]);
  assert.deepEqual(verdicts(column), ["FDM", "FDM", "FDM", "SLA"]);
  assert.deepEqual(verdicts(railing), ["SLA", "SLA", "podebljati", "podebljati"]);
  assert.equal(onModel(column, 200).mm, 1.5);
});

test("cenovnik: popust od 5 komada i dorada na iznos posle popusta", () => {
  const order = { fdmGramsPerUnit: 81, fdmCategory: "tpu", resinMlPerUnit: 0, professionalFinishing: true };
  assert.equal(computeProjectQuote({ ...order, quantity: 4 }).ukupnoRsd, 6480 + 2400 + 1296);
  assert.equal(computeProjectQuote({ ...order, quantity: 5 }).ukupnoRsd, 6885 + 2400 + 1377);
});
