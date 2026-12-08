// Pokretanje: npm test (Node 22.6+, bez dodatnih paketa)
import { test } from "node:test";
import assert from "node:assert/strict";
import { mailtoHref, whatsappHref } from "../src/lib/contact.ts";

const body = "FDM: kuća & dvorište+v2.stl\nKoličina: 2";

test("WhatsApp link nosi ceo tekst porudžbine", () => {
  const url = new URL(whatsappHref(body));
  assert.equal(url.origin + url.pathname, "https://wa.me/381645847802");
  assert.equal(url.searchParams.get("text"), body);
});

test("mejl link čuva &, + i novi red, a razmak je %20", () => {
  const href = mailtoHref("Porudžbina makete", body);
  assert.ok(href.startsWith("mailto:jovan@maketarnica.rs?subject=Porud"));
  assert.ok(!href.includes("+"), href);
  const params = new URLSearchParams(href.split("?")[1]);
  assert.equal(params.get("subject"), "Porudžbina makete");
  assert.equal(params.get("body"), body);
});

test("mejl bez teksta ima samo naslov", () => {
  assert.equal(mailtoHref("Upit"), "mailto:jovan@maketarnica.rs?subject=Upit");
});
