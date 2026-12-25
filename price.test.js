import { initial as c } from "./seed.js";
import { line, quote } from "./price.js";
import assert from "node:assert/strict";
for (const p of c.products)
  assert.equal(line(c, { id: p.id, q: 1 }).price, p.price);
for (let [id, o, n] of [
  [0, { Taille: "Junior 26 cm" }, 790],
  [
    13,
    {
      Taille: "Mega 40 cm",
      Suppléments: ["Chèvre", "Poulet"],
      Retirer: ["cheddar"],
    },
    2440,
  ],
  [16, { Sauces: ["Mayonnaise", "Ketchup"] }, 640],
  [25, { Format: "Grand pot" }, 890],
  [42, { "Pizza 2 · Suppléments": ["Cheddar"] }, 2640],
])
  assert.equal(line(c, { id, q: 2, o }).total, n * 2);
assert.throws(() => line(c, { id: 0, q: -1 }));
assert.throws(() => line(c, { id: 0, q: 1, o: { Suppléments: ["faux"] } }));
assert.equal(
  quote(
    { ...c, promos: { MK: 10 }, zones: { A: 250 } },
    {
      cart: [{ id: 0, q: 1, price: 0 }],
      code: "MK",
      delivery: true,
      zone: "A",
    },
  ).total,
  1141,
);
