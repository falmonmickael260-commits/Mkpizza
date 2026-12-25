import assert from "node:assert/strict";
import fs from "node:fs";
let cookie = "";
async function call(action, data = {}) {
  let r = await fetch("http://localhost:3000/api/store", {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
  cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
  return r.json();
}
assert.ok((await call("admin")).error);
assert.ok(
  (
    await call("login", {
      password: fs.readFileSync(".env.local", "utf8").trim().split("=")[1],
    })
  ).ok,
);
let { config: c } = await call("admin");
assert.ok(c.demo && !process.env.DATABASE_URL);
let test = structuredClone(c);
test.zones = { "Zone test": 250 };
test.promos = { TEST: 10 };
test.livraisonEspeces = true;
try {
  assert.ok((await call("save", { config: test })).config);
  let slot = new Date(
    (Math.ceil(Date.now() / 900000) + 4) * 900000,
  ).toISOString();
  let b = {
    cart: [{ id: 0, q: 1, price: 1 }],
    code: "TEST",
    zone: "Zone test",
    delivery: true,
    phone: "0100000000",
    email: "test@example.com",
    customer: "Test",
    street: "Test",
    total: 1141,
    slot,
  };
  assert.equal((await call("quote", b)).total, 1141);
  assert.ok((await call("order", { ...b, total: 1 })).error);
  assert.ok((await call("order", { ...b, slot: "invalid" })).error);
  let { id } = await call("order", b);
  assert.ok(id);
  for (let status of [1, 2, 3, 4, 5]) {
    await call("status", { id, status });
    assert.equal((await call("track", { id })).status, status);
  }
  test.products[0].stock = false;
  await call("save", { config: test });
  assert.ok((await call("order", b)).error);
  let form = {
    nom: "Essai",
    prenom: "Test",
    email: b.email,
    sujet: "Test",
    message: "Test",
  };
  assert.ok((await call("contact", { ...form, website: "spam" })).error);
  assert.ok((await call("contact", form)).ok);
  assert.equal((await call("admin")).messages[0].nom, "Essai");
  console.log(
    "livraison, remise, prix, créneau, 6 statuts, rupture, contact, antispam OK",
  );
} finally {
  await call("save", { config: c });
  await call("logout");
}
